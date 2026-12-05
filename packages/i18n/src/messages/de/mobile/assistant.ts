import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "Assistent",
  "mobile.assistant.settings.unsupported": "Der Android-Assistent ist nur auf Android-Geräten verfügbar.",
  "mobile.assistant.settings.systemTitle": "Systemassistent",
  "mobile.assistant.settings.systemFooter":
    "Wähle OpenBot als digitalen Standardassistenten. Für die Nutzung per Headset bei gesperrtem Bildschirm aktiviere in den Android-Einstellungen auch den Assistenten auf dem Sperrbildschirm.",
  "mobile.assistant.settings.defaultAssistant": "Standard-Assistent",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "Nicht festgelegt",
  "mobile.assistant.settings.agentTitle": "Standard-Agent",
  "mobile.assistant.settings.agentFooter":
    "Dieser Agent antwortet zuerst, wenn du den Assistenten startest. Du kannst ihn bitten, zu einem anderen Agenten auf demselben Server zu wechseln.",
  "mobile.assistant.settings.defaultAgent": "Agent",
  "mobile.assistant.settings.agentAuto": "Erster verfügbarer",
  "mobile.assistant.bluetooth.title": "Vertrauenswürdige Bluetooth-Geräte",
  "mobile.assistant.bluetooth.footer":
    "Ist eines dieser gekoppelten Headsets aktiv verbunden, kann der Assistent freihändig entsperren. Geräte werden strikt per Bluetooth-Hardware-MAC-Adresse geprüft.",
  "mobile.assistant.bluetooth.allowPermission": "Bluetooth-Zugriff erlauben",
  "mobile.assistant.bluetooth.addDevice": "Vertrauenswürdiges Gerät hinzufügen",
  "mobile.assistant.bluetooth.requirePasscode": "Codewort trotzdem verlangen",
  "mobile.assistant.bluetooth.removeTitle": "{name} entfernen?",
  "mobile.assistant.bluetooth.removeBody":
    "{address} entsperrt den Assistenten nicht mehr, wenn das Gerät oder OpenBot gesperrt ist.",
  "mobile.assistant.bluetooth.pairedTitle": "Gekoppelte Audiogeräte",
  "mobile.assistant.bluetooth.pairedFooter":
    "Kopple dein Headset zuerst in den Android-Bluetooth-Einstellungen und tippe es dann hier an, um seiner Hardware-MAC-Adresse zu vertrauen.",
  "mobile.assistant.bluetooth.nonePaired": "Keine gekoppelten Bluetooth-Audiogeräte gefunden.",
  "mobile.assistant.bluetooth.connected": "Verbunden",
  "mobile.assistant.bluetooth.refresh": "Geräte aktualisieren",
  "mobile.assistant.passcode.title": "Sprachcode",
  "mobile.assistant.passcode.footer":
    "Optionale gesprochene Phrase zum Entsperren des Assistenten bei Sperre ohne vertrauenswürdiges Headset. Wird lokal auf diesem Telefon geprüft.",
  "mobile.assistant.passcode.setup": "Sprachcode festlegen",
  "mobile.assistant.passcode.change": "Sprachcode ändern",
  "mobile.assistant.passcode.set": "Ein",
  "mobile.assistant.passcode.off": "Aus",
  "mobile.assistant.passcode.remove": "Sprachcode entfernen",
  "mobile.assistant.passcode.removeTitle": "Sprachcode entfernen?",
  "mobile.assistant.passcode.removeBody":
    "Ohne Sprachcode funktioniert der Assistent nur im entsperrten Zustand oder mit einem vertrauenswürdigen Bluetooth-Gerät.",
  "mobile.assistant.passcode.fieldLabel": "Gesprochener Code",
  "mobile.assistant.passcode.placeholder": "Zwei oder drei einfache Wörter",
  "mobile.assistant.passcode.hint":
    "Mindestens 3 Buchstaben oder Ziffern. Satzzeichen und Groß-/Kleinschreibung werden ignoriert.",
  "mobile.assistant.passcode.saveFailed": "Sprachcode konnte nicht gespeichert werden.",
  "mobile.assistant.passcode.say": "Sag deinen Code.",
  "mobile.assistant.passcode.checking": "Code wird geprüft…",
  "mobile.assistant.passcode.wrong": "Falscher Code. Versuch es noch einmal.",
  "mobile.assistant.passcode.lockedOut": "Zu viele Fehlversuche. Entsperre OpenBot zum Fortfahren.",
  "mobile.assistant.locked.unlockFirst": "Entsperre zuerst OpenBot.",
  "mobile.assistant.noAgent": "Wähle zuerst einen Agenten in OpenBot.",
  "mobile.assistant.viewOnly": "Dieser Agent ist schreibgeschützt.",
  "mobile.assistant.voiceUnavailable": "Richte zuerst die Telefonstimme in den Spracheinstellungen von OpenBot ein.",
} as const satisfies PartialTranslation<typeof source>;
