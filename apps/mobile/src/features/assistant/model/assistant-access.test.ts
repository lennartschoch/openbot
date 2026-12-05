import { describe, expect, it } from "vitest";
import {
  evaluateAssistantAccess,
  isValidSpokenPasscode,
  normalizeBluetoothMac,
  normalizeSpokenPasscode,
  passcodeBlockedUntil,
  splitLeadingPasscodeWords,
} from "./assistant-access";

const HELMET_MAC = "AA:BB:CC:DD:EE:FF";
const OTHER_MAC = "11:22:33:44:55:66";

describe("Android assistant Bluetooth trust and passcode policy", () => {
  it("normalizes valid hardware MAC addresses and rejects invalid or placeholder MACs", () => {
    expect(normalizeBluetoothMac(" aa:bb:cc:dd:ee:ff ")).toBe(HELMET_MAC);
    expect(normalizeBluetoothMac("00:00:00:00:00:00")).toBeNull();
    expect(normalizeBluetoothMac("02:00:00:00:00:00")).toBeNull();
    expect(normalizeBluetoothMac("Cardo Packtalk")).toBeNull();
    expect(normalizeBluetoothMac("AA:BB:CC:DD:EE")).toBeNull();
  });

  it("normalizes spoken passcodes across case and punctuation", () => {
    expect(normalizeSpokenPasscode("  Open, Sesame! ")).toBe("open sesame");
    expect(isValidSpokenPasscode("ab")).toBe(false);
    expect(isValidSpokenPasscode("a b")).toBe(false);
    expect(isValidSpokenPasscode("red helmet")).toBe(true);
  });

  it("allows unlocked sessions without Bluetooth or passcode", () => {
    expect(
      evaluateAssistantAccess({
        appLockActive: false,
        deviceLocked: false,
        trustedAddresses: [],
        connectedAddresses: [],
        hasPasscode: false,
        requirePasscodeOnTrustedDevice: false,
        passcodeLockedOut: false,
      }),
    ).toEqual({ status: "allowed", reason: "unlocked" });
  });

  it("allows locked sessions only when a trusted Bluetooth MAC is actively connected", () => {
    expect(
      evaluateAssistantAccess({
        appLockActive: true,
        deviceLocked: true,
        trustedAddresses: [HELMET_MAC],
        connectedAddresses: ["aa:bb:cc:dd:ee:ff"],
        hasPasscode: false,
        requirePasscodeOnTrustedDevice: false,
        passcodeLockedOut: false,
      }),
    ).toEqual({ status: "allowed", reason: "trusted-bluetooth" });

    expect(
      evaluateAssistantAccess({
        appLockActive: true,
        deviceLocked: true,
        trustedAddresses: [HELMET_MAC],
        connectedAddresses: [OTHER_MAC],
        hasPasscode: false,
        requirePasscodeOnTrustedDevice: false,
        passcodeLockedOut: false,
      }),
    ).toEqual({ status: "blocked", reason: "locked" });

    expect(
      evaluateAssistantAccess({
        appLockActive: false,
        deviceLocked: true,
        trustedAddresses: ["02:00:00:00:00:00"],
        connectedAddresses: ["02:00:00:00:00:00"],
        hasPasscode: false,
        requirePasscodeOnTrustedDevice: false,
        passcodeLockedOut: false,
      }),
    ).toEqual({ status: "blocked", reason: "locked" });
  });

  it("requires spoken passcode when configured and not bypassed by a trusted headset", () => {
    expect(
      evaluateAssistantAccess({
        appLockActive: true,
        deviceLocked: true,
        trustedAddresses: [HELMET_MAC],
        connectedAddresses: [HELMET_MAC],
        hasPasscode: true,
        requirePasscodeOnTrustedDevice: true,
        passcodeLockedOut: false,
      }),
    ).toEqual({ status: "needs-passcode" });

    expect(
      evaluateAssistantAccess({
        appLockActive: true,
        deviceLocked: false,
        trustedAddresses: [],
        connectedAddresses: [],
        hasPasscode: true,
        requirePasscodeOnTrustedDevice: false,
        passcodeLockedOut: false,
      }),
    ).toEqual({ status: "needs-passcode" });

    expect(
      evaluateAssistantAccess({
        appLockActive: true,
        deviceLocked: true,
        trustedAddresses: [],
        connectedAddresses: [],
        hasPasscode: true,
        requirePasscodeOnTrustedDevice: false,
        passcodeLockedOut: true,
      }),
    ).toEqual({ status: "blocked", reason: "passcode-locked-out" });
  });

  it("splits leading passcode words so spoken passcodes can be stripped before reaching an agent", () => {
    expect(splitLeadingPasscodeWords("Red helmet, check my calendar", 2)).toEqual({
      prefix: "red helmet",
      rest: "check my calendar",
    });
    expect(splitLeadingPasscodeWords("Red helmet.", 2)).toEqual({
      prefix: "red helmet",
      rest: "",
    });
    expect(splitLeadingPasscodeWords("OnlyOne", 2)).toBeNull();
  });

  it("applies progressive lockout delays after 3 failed passcode attempts", () => {
    const now = 1_000_000;
    expect(passcodeBlockedUntil({ failures: 3, lastFailureAt: now }, now)).toBeNull();
    expect(passcodeBlockedUntil({ failures: 4, lastFailureAt: now }, now + 10_000)).toBe(now + 30_000);
    expect(passcodeBlockedUntil({ failures: 4, lastFailureAt: now }, now + 31_000)).toBeNull();
  });
});
