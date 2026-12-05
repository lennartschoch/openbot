import { defineMessages } from "../../../message";

export const messages = defineMessages("mobile.assistant", {
  "mobile.assistant.settings.title": "Assistant",
  "mobile.assistant.settings.unsupported": "Android Assistant is available only on Android devices.",
  "mobile.assistant.settings.systemTitle": "System assistant",
  "mobile.assistant.settings.systemFooter":
    "Choose OpenBot as your default digital assistant. To use it from a headset while locked, also allow the assistant on the lock screen in Android settings.",
  "mobile.assistant.settings.defaultAssistant": "Default digital assistant",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "Not set",
  "mobile.assistant.settings.agentTitle": "Default agent",
  "mobile.assistant.settings.agentFooter":
    "This agent answers first when you invoke the assistant. You can ask it to switch to another agent on the same server.",
  "mobile.assistant.settings.defaultAgent": "Agent",
  "mobile.assistant.settings.agentAuto": "First available",
  "mobile.assistant.bluetooth.title": "Trusted Bluetooth devices",
  "mobile.assistant.bluetooth.footer":
    "When one of these paired headsets is actively connected, the assistant can unlock hands-free. Devices are verified strictly by hardware Bluetooth MAC address.",
  "mobile.assistant.bluetooth.allowPermission": "Allow Bluetooth access",
  "mobile.assistant.bluetooth.addDevice": "Add trusted device",
  "mobile.assistant.bluetooth.requirePasscode": "Still require passcode",
  "mobile.assistant.bluetooth.removeTitle": "Remove {name}?",
  "mobile.assistant.bluetooth.removeBody":
    "{address} will no longer unlock the assistant while the device or OpenBot is locked.",
  "mobile.assistant.bluetooth.pairedTitle": "Paired audio devices",
  "mobile.assistant.bluetooth.pairedFooter":
    "Pair your headset in Android Bluetooth settings first, then tap it here to trust its hardware MAC address.",
  "mobile.assistant.bluetooth.nonePaired": "No paired Bluetooth audio devices found.",
  "mobile.assistant.bluetooth.connected": "Connected",
  "mobile.assistant.bluetooth.refresh": "Refresh devices",
  "mobile.assistant.passcode.title": "Voice passcode",
  "mobile.assistant.passcode.footer":
    "Optional spoken phrase to unlock the assistant when locked and no trusted Bluetooth headset is connected. Verified locally on this phone.",
  "mobile.assistant.passcode.setup": "Set voice passcode",
  "mobile.assistant.passcode.change": "Change voice passcode",
  "mobile.assistant.passcode.set": "On",
  "mobile.assistant.passcode.off": "Off",
  "mobile.assistant.passcode.remove": "Remove voice passcode",
  "mobile.assistant.passcode.removeTitle": "Remove voice passcode?",
  "mobile.assistant.passcode.removeBody":
    "Without a voice passcode, the assistant will only work while unlocked or connected to a trusted Bluetooth device.",
  "mobile.assistant.passcode.fieldLabel": "Spoken passcode",
  "mobile.assistant.passcode.placeholder": "Two or three easy words",
  "mobile.assistant.passcode.hint": "Use at least 3 letters or numbers. Punctuation and case are ignored.",
  "mobile.assistant.passcode.saveFailed": "Could not save the voice passcode.",
  "mobile.assistant.passcode.say": "Say your passcode.",
  "mobile.assistant.passcode.checking": "Checking passcode…",
  "mobile.assistant.passcode.wrong": "Wrong passcode. Try again.",
  "mobile.assistant.passcode.lockedOut": "Too many failed attempts. Unlock OpenBot to continue.",
  "mobile.assistant.locked.unlockFirst": "Unlock OpenBot first.",
  "mobile.assistant.noAgent": "Choose an agent in OpenBot first.",
  "mobile.assistant.viewOnly": "This agent is view-only.",
  "mobile.assistant.voiceUnavailable": "Set up Phone Voice in OpenBot Voice settings first.",
});
