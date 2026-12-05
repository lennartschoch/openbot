import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "Assistent",
  "mobile.assistant.settings.unsupported": "Android-assistent is alleen beschikbaar op Android-apparaten.",
  "mobile.assistant.settings.systemTitle": "Systeemassistent",
  "mobile.assistant.settings.systemFooter":
    "Kies OpenBot als standaard digitale assistent. Sta in Android-instellingen ook de assistent op het vergrendelscherm toe om handsfree via een headset te praten.",
  "mobile.assistant.settings.defaultAssistant": "Standaard digitale assistent",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "Niet ingesteld",
  "mobile.assistant.settings.agentTitle": "Standaardagent",
  "mobile.assistant.settings.agentFooter":
    "Deze agent antwoordt als eerste wanneer je de assistent oproept. Je kunt vragen om over te schakelen naar een andere agent op dezelfde server.",
  "mobile.assistant.settings.defaultAgent": "Agent",
  "mobile.assistant.settings.agentAuto": "Eerste beschikbare",
  "mobile.assistant.bluetooth.title": "Vertrouwde Bluetooth-apparaten",
  "mobile.assistant.bluetooth.footer":
    "Wanneer een van deze gekoppelde headsets actief verbonden is, ontgrendelt de assistent handsfree. Apparaten worden strikt geverifieerd op Bluetooth-MAC-adres.",
  "mobile.assistant.bluetooth.allowPermission": "Bluetooth-toegang toestaan",
  "mobile.assistant.bluetooth.addDevice": "Vertrouwd apparaat toevoegen",
  "mobile.assistant.bluetooth.requirePasscode": "Toch wachtwoord vereisen",
  "mobile.assistant.bluetooth.removeTitle": "{name} verwijderen?",
  "mobile.assistant.bluetooth.removeBody":
    "{address} ontgrendelt de assistent niet meer wanneer het apparaat of OpenBot vergrendeld is.",
  "mobile.assistant.bluetooth.pairedTitle": "Gekoppelde audioapparaten",
  "mobile.assistant.bluetooth.pairedFooter":
    "Koppel je headset eerst in de Android Bluetooth-instellingen en tik er hier op om het MAC-adres te vertrouwen.",
  "mobile.assistant.bluetooth.nonePaired": "Geen gekoppelde Bluetooth-audioapparaten gevonden.",
  "mobile.assistant.bluetooth.connected": "Verbonden",
  "mobile.assistant.bluetooth.refresh": "Apparaten vernieuwen",
  "mobile.assistant.passcode.title": "Spraakcode",
  "mobile.assistant.passcode.footer":
    "Optionele gesproken zin om de assistent te ontgrendelen wanneer deze vergrendeld is en er geen vertrouwde headset verbonden is. Lokaal op deze telefoon gecontroleerd.",
  "mobile.assistant.passcode.setup": "Spraakcode instellen",
  "mobile.assistant.passcode.change": "Spraakcode wijzigen",
  "mobile.assistant.passcode.set": "Aan",
  "mobile.assistant.passcode.off": "Uit",
  "mobile.assistant.passcode.remove": "Spraakcode verwijderen",
  "mobile.assistant.passcode.removeTitle": "Spraakcode verwijderen?",
  "mobile.assistant.passcode.removeBody":
    "Zonder spraakcode werkt de assistent alleen ontgrendeld of met een vertrouwd Bluetooth-apparaat.",
  "mobile.assistant.passcode.fieldLabel": "Gesproken code",
  "mobile.assistant.passcode.placeholder": "Twee of drie makkelijke woorden",
  "mobile.assistant.passcode.hint":
    "Gebruik minimaal 3 letters of cijfers. Leestekens en hoofdletters worden genegeerd.",
  "mobile.assistant.passcode.saveFailed": "Kon de spraakcode niet opslaan.",
  "mobile.assistant.passcode.say": "Zeg je code.",
  "mobile.assistant.passcode.checking": "Code controleren…",
  "mobile.assistant.passcode.wrong": "Verkeerde code. Probeer opnieuw.",
  "mobile.assistant.passcode.lockedOut": "Te veel mislukte pogingen. Ontgrendel OpenBot om door te gaan.",
  "mobile.assistant.locked.unlockFirst": "Ontgrendel OpenBot eerst.",
  "mobile.assistant.noAgent": "Kies eerst een agent in OpenBot.",
  "mobile.assistant.viewOnly": "Deze agent is alleen-lezen.",
  "mobile.assistant.voiceUnavailable": "Stel eerst Telefoonstem in via de spraakinstellingen van OpenBot.",
} as const satisfies PartialTranslation<typeof source>;
