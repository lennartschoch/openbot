import { type NativeModule, requireOptionalNativeModule } from "expo";
import { useSyncExternalStore } from "react";
import { AppRegistry, PermissionsAndroid, Platform } from "react-native";
import { isAndroid } from "@/shared/lib/platform";

export type AssistantCommand = "toggleMute" | "sendNow" | "interrupt" | "end";

export interface AssistantSessionSnapshot {
  active: boolean;
  sessionId: string | null;
  deviceLocked: boolean;
}

export interface BluetoothAudioDevice {
  address: string;
  name: string;
  connected: boolean;
}

export interface AssistantOverlayPayload {
  title: string;
  caption: string;
  avatarUri: string | null;
  palette: readonly number[];
  accentFill: string | null;
  accentGlyph: string | null;
  trailingMode: "none" | "send" | "stop";
  trailingLabel: string;
  centerMode: "mic" | "micOff" | "spinner" | "lock";
  centerLabel: string;
  centerPressable: boolean;
  closeLabel: string;
  level: number;
  dark: boolean;
  locked: boolean;
}

declare class AndroidAssistantNativeModule extends NativeModule<{
  onAssistantSession: (event: AssistantSessionSnapshot) => void;
  onAssistantCommand: (event: { sessionId: string; command: string }) => void;
}> {
  active(): AssistantSessionSnapshot;
  ready(): void;
  update(stateJson: string): void;
  savePreview(previewJson: string): void;
  clearPreview(): void;
  dismiss(): void;
  isDefaultAssistant(): boolean;
  openAssistantSettings(): boolean;
  hasBluetoothPermission(): boolean;
  connectedBluetoothAudioAddresses(): string[];
  listBluetoothAudioDevices(): string;
  isDeviceLocked(): boolean;
}

const ASSISTANT_SESSION_TASK = "OpenBotAssistantSession";

const native = isAndroid ? requireOptionalNativeModule<AndroidAssistantNativeModule>("OpenBotAndroidAssistant") : null;

export const androidAssistantSupported = native !== null;

export type AssistantCommandHandler = (sessionId: string, command: AssistantCommand) => void;

const INACTIVE_SESSION: AssistantSessionSnapshot = { active: false, sessionId: null, deviceLocked: false };

let installed = false;
let session: AssistantSessionSnapshot = INACTIVE_SESSION;
let commandHandler: AssistantCommandHandler | null = null;
const pendingCommands: Array<{ sessionId: string; command: AssistantCommand }> = [];
const listeners = new Set<() => void>();
let lastSentState: string | null = null;

function isAssistantCommand(value: string): value is AssistantCommand {
  return value === "toggleMute" || value === "sendNow" || value === "interrupt" || value === "end";
}

function setSession(next: AssistantSessionSnapshot): void {
  const normalized: AssistantSessionSnapshot = {
    active: next.active === true,
    sessionId: typeof next.sessionId === "string" && next.sessionId.length > 0 ? next.sessionId : null,
    deviceLocked: next.deviceLocked === true,
  };
  if (
    normalized.active === session.active &&
    normalized.sessionId === session.sessionId &&
    normalized.deviceLocked === session.deviceLocked
  ) {
    return;
  }
  session = normalized;
  if (!normalized.active) {
    lastSentState = null;
    pendingCommands.splice(0);
  }
  for (const listener of listeners) listener();
}

function untilAssistantEnds(): Promise<void> {
  if (native) setSession(native.active());
  return new Promise((resolve) => {
    const check = () => {
      if (session.active) return;
      listeners.delete(check);
      resolve();
    };
    listeners.add(check);
    check();
  });
}

export function installAndroidAssistant(): void {
  if (installed || !native) return;
  installed = true;
  native.addListener("onAssistantSession", (event) => setSession(event));
  native.addListener("onAssistantCommand", ({ sessionId, command }) => {
    if (!isAssistantCommand(command)) return;
    if (commandHandler) commandHandler(sessionId, command);
    else pendingCommands.push({ sessionId, command });
  });
  setSession(native.active());
  AppRegistry.registerHeadlessTask(ASSISTANT_SESSION_TASK, () => untilAssistantEnds);
  native.ready();
}

export function setAndroidAssistantCommandHandler(next: AssistantCommandHandler): () => void {
  commandHandler = next;
  for (const entry of pendingCommands.splice(0)) next(entry.sessionId, entry.command);
  return () => {
    if (commandHandler === next) commandHandler = null;
  };
}

function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAndroidAssistantSession(): AssistantSessionSnapshot {
  return useSyncExternalStore(subscribeSession, () => session);
}

export function useAndroidAssistantActive(): boolean {
  return useSyncExternalStore(subscribeSession, () => session.active);
}

export function updateAndroidAssistantState(payload: AssistantOverlayPayload): void {
  if (!native) return;
  const serialized = JSON.stringify(payload);
  if (serialized === lastSentState) return;
  lastSentState = serialized;
  native.update(serialized);
}

export function saveAndroidAssistantPreview(payload: AssistantOverlayPayload): void {
  native?.savePreview(JSON.stringify(payload));
}

export function clearAndroidAssistantPreview(): void {
  native?.clearPreview();
}

export function dismissAndroidAssistant(): void {
  native?.dismiss();
}

export function isDefaultAndroidAssistant(): boolean {
  return native?.isDefaultAssistant() ?? false;
}

export function openAndroidAssistantSettings(): boolean {
  return native?.openAssistantSettings() ?? false;
}

export function hasBluetoothConnectPermission(): boolean {
  return native?.hasBluetoothPermission() ?? false;
}

export async function requestBluetoothConnectPermission(): Promise<boolean> {
  if (!isAndroid || !native) return false;
  if (native.hasBluetoothPermission()) return true;
  if (typeof Platform.Version === "number" && Platform.Version < 31) {
    return native.hasBluetoothPermission();
  }
  const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT);
  return granted === PermissionsAndroid.RESULTS.GRANTED;
}

export function connectedBluetoothAudioAddresses(): string[] {
  return native?.connectedBluetoothAudioAddresses() ?? [];
}

export function listBluetoothAudioDevices(): BluetoothAudioDevice[] {
  if (!native) return [];
  try {
    const parsed = JSON.parse(native.listBluetoothAudioDevices());
    if (!Array.isArray(parsed)) return [];
    const devices: BluetoothAudioDevice[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item === "object" &&
        typeof item.address === "string" &&
        typeof item.name === "string" &&
        typeof item.connected === "boolean"
      ) {
        devices.push({ address: item.address, name: item.name, connected: item.connected });
      }
    }
    return devices;
  } catch {
    return [];
  }
}

export function isAndroidDeviceLocked(): boolean {
  return native?.isDeviceLocked() ?? false;
}

export function resetAndroidAssistant(): void {
  if (!native) return;
  commandHandler = null;
  pendingCommands.splice(0);
  lastSentState = null;
  native.clearPreview();
  if (session.active) native.dismiss();
}
