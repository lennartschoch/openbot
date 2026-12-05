import { pbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, hexToBytes, utf8ToBytes } from "@noble/hashes/utils.js";
import { isDynamicRecord, isString } from "@openbot/contracts/runtime-values";
import { getRandomBytes } from "expo-crypto";
import { create } from "zustand";
import { confirmOwner, useAppLock } from "@/features/app-lock/model/app-lock";
import { nativeDerivePin } from "@/features/app-lock/model/app-lock-native";
import { appLockEnabled } from "@/features/app-lock/model/app-lock-storage";
import { accountScope } from "@/shared/lib/account-scope";
import * as LockedKeychain from "@/shared/lib/locked-keychain";
import {
  isValidSpokenPasscode,
  MAX_PASSCODE_FAILURES,
  normalizeBluetoothMac,
  normalizeSpokenPasscode,
  type PasscodeAttempts,
  passcodeBlockedUntil,
  splitLeadingPasscodeWords,
} from "./assistant-access";

export {
  type AssistantAccessDecision,
  evaluateAssistantAccess,
  isValidSpokenPasscode,
  MAX_PASSCODE_FAILURES,
  normalizeBluetoothMac,
  normalizeSpokenPasscode,
  type PasscodeAttempts,
  passcodeBlockedUntil,
  splitLeadingPasscodeWords,
} from "./assistant-access";

const PASSCODE_ITERATIONS = nativeDerivePin ? 30_000 : 2_000;

export interface AssistantAgentTarget {
  serverId: string;
  agentId: string;
}

export interface TrustedBluetoothDevice {
  address: string;
  name: string;
}

interface StoredAssistantConfig {
  defaultAgent: AssistantAgentTarget | null;
  trustedBluetoothDevices: TrustedBluetoothDevice[];
  requirePasscodeOnTrustedDevice: boolean;
}

interface StoredPasscode {
  salt: string;
  hash: string;
  iterations: number;
  wordCount?: number;
}

interface AssistantSettingsState extends StoredAssistantConfig {
  account: string | null;
  ready: boolean;
  hasPasscode: boolean;
  attempts: PasscodeAttempts;
}

const DEFAULT_CONFIG: StoredAssistantConfig = {
  defaultAgent: null,
  trustedBluetoothDevices: [],
  requirePasscodeOnTrustedDevice: false,
};

export const useAssistantSettings = create<AssistantSettingsState>(() => ({
  ...DEFAULT_CONFIG,
  account: null,
  ready: false,
  hasPasscode: false,
  attempts: { failures: 0, lastFailureAt: 0 },
}));

function configKey(scope: string): string {
  return `openbot.android-assistant.config.v1.${scope}`;
}

function passcodeKey(scope: string): string {
  return `openbot.android-assistant.passcode.v1.${scope}`;
}

function attemptsKey(scope: string): string {
  return `openbot.android-assistant.attempts.v1.${scope}`;
}

function decodeConfig(raw: string | null): StoredAssistantConfig {
  if (!raw) return DEFAULT_CONFIG;
  try {
    const parsed = JSON.parse(raw);
    if (!isDynamicRecord(parsed)) return DEFAULT_CONFIG;
    const rawAgent = parsed.defaultAgent;
    const defaultAgent =
      isDynamicRecord(rawAgent) && isString(rawAgent.serverId) && isString(rawAgent.agentId)
        ? { serverId: rawAgent.serverId, agentId: rawAgent.agentId }
        : null;
    const seen = new Set<string>();
    const trustedBluetoothDevices: TrustedBluetoothDevice[] = [];
    if (Array.isArray(parsed.trustedBluetoothDevices)) {
      for (const entry of parsed.trustedBluetoothDevices) {
        if (!isDynamicRecord(entry) || !isString(entry.address) || !isString(entry.name)) continue;
        const mac = normalizeBluetoothMac(entry.address);
        if (!mac || seen.has(mac)) continue;
        seen.add(mac);
        trustedBluetoothDevices.push({ address: mac, name: entry.name.trim() || mac });
      }
    }
    return {
      defaultAgent,
      trustedBluetoothDevices,
      requirePasscodeOnTrustedDevice: parsed.requirePasscodeOnTrustedDevice === true,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

function decodePasscode(raw: string | null): StoredPasscode | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (
      !isDynamicRecord(parsed) ||
      !isString(parsed.salt) ||
      !/^[0-9a-f]{32}$/.test(parsed.salt) ||
      !isString(parsed.hash) ||
      !/^[0-9a-f]{64}$/.test(parsed.hash) ||
      typeof parsed.iterations !== "number" ||
      !Number.isInteger(parsed.iterations) ||
      parsed.iterations <= 0
    ) {
      return null;
    }
    const wordCount =
      typeof parsed.wordCount === "number" && Number.isInteger(parsed.wordCount) && parsed.wordCount > 0
        ? parsed.wordCount
        : undefined;
    return {
      salt: parsed.salt,
      hash: parsed.hash,
      iterations: parsed.iterations,
      ...(wordCount !== undefined ? { wordCount } : {}),
    };
  } catch {
    return null;
  }
}

function decodeAttempts(raw: string | null): PasscodeAttempts {
  if (!raw) return { failures: 0, lastFailureAt: 0 };
  try {
    const parsed = JSON.parse(raw);
    if (
      !isDynamicRecord(parsed) ||
      typeof parsed.failures !== "number" ||
      !Number.isInteger(parsed.failures) ||
      parsed.failures < 0 ||
      typeof parsed.lastFailureAt !== "number"
    ) {
      return { failures: 0, lastFailureAt: 0 };
    }
    return { failures: parsed.failures, lastFailureAt: parsed.lastFailureAt };
  } catch {
    return { failures: 0, lastFailureAt: 0 };
  }
}

async function derivePasscode(normalized: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  if (nativeDerivePin) return hexToBytes(await nativeDerivePin(normalized, bytesToHex(salt), iterations));
  return pbkdf2Async(sha256, utf8ToBytes(normalized), salt, { c: iterations, dkLen: 32 });
}

async function requireOwnerForSecurityChange(): Promise<boolean> {
  const lockState = useAppLock.getState();
  if (lockState.status !== "ready") return false;
  if (!appLockEnabled(lockState.config)) return true;
  return confirmOwner();
}

export async function loadAssistantSettings(apiUrl: string, userId: string): Promise<void> {
  const scope = accountScope(apiUrl, userId);
  if (useAssistantSettings.getState().account === scope && useAssistantSettings.getState().ready) return;
  const [rawConfig, rawPasscode, rawAttempts] = await Promise.all([
    LockedKeychain.getItemAsync(configKey(scope)).catch(() => null),
    LockedKeychain.getItemAsync(passcodeKey(scope)).catch(() => null),
    LockedKeychain.getItemAsync(attemptsKey(scope)).catch(() => null),
  ]);
  const config = decodeConfig(rawConfig);
  const passcode = decodePasscode(rawPasscode);
  const attempts = decodeAttempts(rawAttempts);
  useAssistantSettings.setState({
    ...config,
    account: scope,
    ready: true,
    hasPasscode: passcode !== null,
    attempts,
  });
}

async function persistConfig(scope: string, config: StoredAssistantConfig): Promise<void> {
  await LockedKeychain.setItemAsync(configKey(scope), JSON.stringify(config));
  if (useAssistantSettings.getState().account === scope) {
    useAssistantSettings.setState(config);
  }
}

export async function saveAssistantDefaultAgent(
  apiUrl: string,
  userId: string,
  target: AssistantAgentTarget | null,
): Promise<void> {
  const scope = accountScope(apiUrl, userId);
  const current = useAssistantSettings.getState();
  await persistConfig(scope, {
    defaultAgent: target,
    trustedBluetoothDevices: current.account === scope ? current.trustedBluetoothDevices : [],
    requirePasscodeOnTrustedDevice: current.account === scope ? current.requirePasscodeOnTrustedDevice : false,
  });
}

export async function addTrustedBluetoothDevice(
  apiUrl: string,
  userId: string,
  device: TrustedBluetoothDevice,
): Promise<boolean> {
  const mac = normalizeBluetoothMac(device.address);
  if (!mac) return false;
  if (!(await requireOwnerForSecurityChange())) return false;
  const scope = accountScope(apiUrl, userId);
  const current = useAssistantSettings.getState();
  const existing = current.account === scope ? current.trustedBluetoothDevices : [];
  const nextDevices = [
    ...existing.filter((entry) => entry.address !== mac),
    { address: mac, name: device.name.trim() || mac },
  ];
  await persistConfig(scope, {
    defaultAgent: current.account === scope ? current.defaultAgent : null,
    trustedBluetoothDevices: nextDevices,
    requirePasscodeOnTrustedDevice: current.account === scope ? current.requirePasscodeOnTrustedDevice : false,
  });
  return true;
}

export async function removeTrustedBluetoothDevice(apiUrl: string, userId: string, address: string): Promise<boolean> {
  const mac = normalizeBluetoothMac(address);
  if (!mac) return false;
  if (!(await requireOwnerForSecurityChange())) return false;
  const scope = accountScope(apiUrl, userId);
  const current = useAssistantSettings.getState();
  const existing = current.account === scope ? current.trustedBluetoothDevices : [];
  await persistConfig(scope, {
    defaultAgent: current.account === scope ? current.defaultAgent : null,
    trustedBluetoothDevices: existing.filter((entry) => entry.address !== mac),
    requirePasscodeOnTrustedDevice: current.account === scope ? current.requirePasscodeOnTrustedDevice : false,
  });
  return true;
}

export async function setRequirePasscodeOnTrustedDevice(
  apiUrl: string,
  userId: string,
  required: boolean,
): Promise<boolean> {
  if (!(await requireOwnerForSecurityChange())) return false;
  const scope = accountScope(apiUrl, userId);
  const current = useAssistantSettings.getState();
  await persistConfig(scope, {
    defaultAgent: current.account === scope ? current.defaultAgent : null,
    trustedBluetoothDevices: current.account === scope ? current.trustedBluetoothDevices : [],
    requirePasscodeOnTrustedDevice: required,
  });
  return true;
}

export async function saveAssistantPasscode(apiUrl: string, userId: string, phrase: string): Promise<boolean> {
  if (!isValidSpokenPasscode(phrase)) return false;
  if (!(await requireOwnerForSecurityChange())) return false;
  const scope = accountScope(apiUrl, userId);
  const normalized = normalizeSpokenPasscode(phrase);
  const wordCount = normalized.split(" ").filter(Boolean).length;
  const salt = getRandomBytes(16);
  const hash = await derivePasscode(normalized, salt, PASSCODE_ITERATIONS);
  const stored: StoredPasscode = {
    salt: bytesToHex(salt),
    hash: bytesToHex(hash),
    iterations: PASSCODE_ITERATIONS,
    wordCount,
  };
  await LockedKeychain.setItemAsync(passcodeKey(scope), JSON.stringify(stored));
  await LockedKeychain.deleteItemAsync(attemptsKey(scope)).catch(() => undefined);
  if (useAssistantSettings.getState().account === scope) {
    useAssistantSettings.setState({ hasPasscode: true, attempts: { failures: 0, lastFailureAt: 0 } });
  }
  return true;
}

export async function removeAssistantPasscode(apiUrl: string, userId: string): Promise<boolean> {
  if (!(await requireOwnerForSecurityChange())) return false;
  const scope = accountScope(apiUrl, userId);
  await LockedKeychain.deleteItemAsync(passcodeKey(scope)).catch(() => undefined);
  await LockedKeychain.deleteItemAsync(attemptsKey(scope)).catch(() => undefined);
  if (useAssistantSettings.getState().account === scope) {
    useAssistantSettings.setState({ hasPasscode: false, attempts: { failures: 0, lastFailureAt: 0 } });
  }
  return true;
}

async function matchesStoredPasscode(stored: StoredPasscode, candidate: string): Promise<boolean> {
  const normalized = normalizeSpokenPasscode(candidate);
  if (!normalized) return false;
  const expected = hexToBytes(stored.hash);
  const actual = await derivePasscode(normalized, hexToBytes(stored.salt), stored.iterations);
  let diff = expected.length ^ actual.length;
  for (let index = 0; index < expected.length; index += 1) diff |= (expected[index] ?? 0) ^ (actual[index] ?? 0);
  return diff === 0;
}

export async function sanitizeVoiceTextForPasscode(text: string): Promise<string | null> {
  const state = useAssistantSettings.getState();
  if (!state.hasPasscode || !state.account) return text;
  const rawPasscode = await LockedKeychain.getItemAsync(passcodeKey(state.account)).catch(() => null);
  const stored = decodePasscode(rawPasscode);
  if (!stored) return text;
  if (await matchesStoredPasscode(stored, text)) return null;
  if (stored.wordCount) {
    const split = splitLeadingPasscodeWords(text, stored.wordCount);
    if (split && (await matchesStoredPasscode(stored, split.prefix))) {
      return split.rest || null;
    }
  }
  return text;
}

export type PasscodeVerifyResult = "matched" | "wrong" | "blocked" | "tooManyAttempts" | "unavailable";

export async function verifyAssistantPasscode(
  apiUrl: string,
  userId: string,
  spokenPhrase: string,
): Promise<PasscodeVerifyResult> {
  const scope = accountScope(apiUrl, userId);
  const [rawPasscode, rawAttempts] = await Promise.all([
    LockedKeychain.getItemAsync(passcodeKey(scope)).catch(() => null),
    LockedKeychain.getItemAsync(attemptsKey(scope)).catch(() => null),
  ]);
  const stored = decodePasscode(rawPasscode);
  if (!stored) return "unavailable";
  const attempts = decodeAttempts(rawAttempts);
  const now = Date.now();
  if (attempts.failures >= MAX_PASSCODE_FAILURES) return "tooManyAttempts";
  if (passcodeBlockedUntil(attempts, now) !== null) return "blocked";
  const counted: PasscodeAttempts = { failures: attempts.failures + 1, lastFailureAt: now };
  await LockedKeychain.setItemAsync(attemptsKey(scope), JSON.stringify(counted)).catch(() => undefined);
  if (useAssistantSettings.getState().account === scope) useAssistantSettings.setState({ attempts: counted });
  const normalized = normalizeSpokenPasscode(spokenPhrase);
  if (!normalized) return counted.failures >= MAX_PASSCODE_FAILURES ? "tooManyAttempts" : "wrong";
  const expected = hexToBytes(stored.hash);
  const actual = await derivePasscode(normalized, hexToBytes(stored.salt), stored.iterations);
  let diff = expected.length ^ actual.length;
  for (let index = 0; index < expected.length; index += 1) diff |= (expected[index] ?? 0) ^ (actual[index] ?? 0);
  if (diff !== 0) return counted.failures >= MAX_PASSCODE_FAILURES ? "tooManyAttempts" : "wrong";
  await LockedKeychain.deleteItemAsync(attemptsKey(scope)).catch(() => undefined);
  if (useAssistantSettings.getState().account === scope) {
    useAssistantSettings.setState({ attempts: { failures: 0, lastFailureAt: 0 } });
  }
  return "matched";
}

export async function clearAssistantSettings(apiUrl: string, userId: string): Promise<void> {
  const scope = accountScope(apiUrl, userId);
  await Promise.all([
    LockedKeychain.deleteItemAsync(configKey(scope)).catch(() => undefined),
    LockedKeychain.deleteItemAsync(passcodeKey(scope)).catch(() => undefined),
    LockedKeychain.deleteItemAsync(attemptsKey(scope)).catch(() => undefined),
  ]);
  resetAssistantSettingsMemory();
}

export function resetAssistantSettingsMemory(): void {
  useAssistantSettings.setState({
    ...DEFAULT_CONFIG,
    account: null,
    ready: false,
    hasPasscode: false,
    attempts: { failures: 0, lastFailureAt: 0 },
  });
}
