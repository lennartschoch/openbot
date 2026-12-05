const MAC_PATTERN = /^[0-9A-F]{2}(:[0-9A-F]{2}){5}$/;
const INVALID_MACS = new Set(["00:00:00:00:00:00", "02:00:00:00:00:00"]);
const PASSCODE_MIN_ALNUM = 3;
const PASSCODE_MAX_LENGTH = 80;
const FREE_FAILURES = 3;
const FAILURE_DELAYS_MS = [30_000, 60_000, 300_000, 900_000, 3_600_000] as const;

export const MAX_PASSCODE_FAILURES = 10;

export interface PasscodeAttempts {
  failures: number;
  lastFailureAt: number;
}

export type AssistantAccessDecision =
  | { status: "allowed"; reason: "unlocked" | "trusted-bluetooth" }
  | { status: "needs-passcode" }
  | { status: "blocked"; reason: "locked" | "passcode-locked-out" };

export function normalizeBluetoothMac(value: string): string | null {
  const normalized = value.trim().toUpperCase();
  if (!MAC_PATTERN.test(normalized) || INVALID_MACS.has(normalized)) return null;
  return normalized;
}

export function normalizeSpokenPasscode(phrase: string): string {
  return phrase
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function isValidSpokenPasscode(phrase: string): boolean {
  const normalized = normalizeSpokenPasscode(phrase);
  if (normalized.length > PASSCODE_MAX_LENGTH) return false;
  return normalized.replace(/ /g, "").length >= PASSCODE_MIN_ALNUM;
}

export function splitLeadingPasscodeWords(text: string, wordCount: number): { prefix: string; rest: string } | null {
  if (wordCount <= 0) return null;
  const matches = [...text.matchAll(/[\p{L}\p{N}]+/gu)];
  if (matches.length < wordCount) return null;
  const last = matches[wordCount - 1];
  if (!last || last.index === undefined) return null;
  const endIndex = last.index + last[0].length;
  const prefix = normalizeSpokenPasscode(text.slice(0, endIndex));
  const rest = text
    .slice(endIndex)
    .replace(/^[\s,.;:!?-]+/u, "")
    .trim();
  return { prefix, rest };
}

export function passcodeBlockedUntil(attempts: PasscodeAttempts, now = Date.now()): number | null {
  if (attempts.failures <= FREE_FAILURES) return null;
  if (now < attempts.lastFailureAt) return now + FAILURE_DELAYS_MS[0];
  const delay = FAILURE_DELAYS_MS[attempts.failures - FREE_FAILURES - 1] ?? FAILURE_DELAYS_MS[4];
  const until = attempts.lastFailureAt + delay;
  return until > now ? until : null;
}

export function evaluateAssistantAccess(input: {
  appLockActive: boolean;
  deviceLocked: boolean;
  trustedAddresses: readonly string[];
  connectedAddresses: readonly string[];
  hasPasscode: boolean;
  requirePasscodeOnTrustedDevice: boolean;
  passcodeLockedOut: boolean;
}): AssistantAccessDecision {
  const trusted = new Set<string>();
  for (const address of input.trustedAddresses) {
    const normalized = normalizeBluetoothMac(address);
    if (normalized) trusted.add(normalized);
  }
  const trustedConnected = input.connectedAddresses.some((address) => {
    const normalized = normalizeBluetoothMac(address);
    return normalized !== null && trusted.has(normalized);
  });
  if (!input.appLockActive && !input.deviceLocked) {
    return { status: "allowed", reason: "unlocked" };
  }
  if (trustedConnected && !input.requirePasscodeOnTrustedDevice) {
    return { status: "allowed", reason: "trusted-bluetooth" };
  }
  if (input.hasPasscode) {
    if (input.passcodeLockedOut) return { status: "blocked", reason: "passcode-locked-out" };
    return { status: "needs-passcode" };
  }
  return { status: "blocked", reason: "locked" };
}
