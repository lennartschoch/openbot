import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "Asystent",
  "mobile.assistant.settings.unsupported": "Asystent Android jest dostępny tylko na urządzeniach z Androidem.",
  "mobile.assistant.settings.systemTitle": "Asystent systemowy",
  "mobile.assistant.settings.systemFooter":
    "Wybierz OpenBot jako domyślnego asystenta cyfrowego. Aby korzystać z niego przez zestaw słuchawkowy przy zablokowanym ekranie, zezwól też na asystenta na ekranie blokady w ustawieniach Androida.",
  "mobile.assistant.settings.defaultAssistant": "Domyślny asystent cyfrowy",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "Nie ustawiono",
  "mobile.assistant.settings.agentTitle": "Domyślny agent",
  "mobile.assistant.settings.agentFooter":
    "Ten agent odpowiada jako pierwszy po wywołaniu asystenta. Możesz poprosić go o przełączenie na innego agenta na tym samym serwerze.",
  "mobile.assistant.settings.defaultAgent": "Agent",
  "mobile.assistant.settings.agentAuto": "Pierwszy dostępny",
  "mobile.assistant.bluetooth.title": "Zaufane urządzenia Bluetooth",
  "mobile.assistant.bluetooth.footer":
    "Gdy jeden z tych sparowanych zestawów słuchawkowych jest aktywnie połączony, asystent może odblokować się bez użycia rąk. Urządzenia są weryfikowane wyłącznie po sprzętowym adresie MAC Bluetooth.",
  "mobile.assistant.bluetooth.allowPermission": "Zezwól na dostęp Bluetooth",
  "mobile.assistant.bluetooth.addDevice": "Dodaj zaufane urządzenie",
  "mobile.assistant.bluetooth.requirePasscode": "Nadal wymagaj hasła głosowego",
  "mobile.assistant.bluetooth.removeTitle": "Usunąć {name}?",
  "mobile.assistant.bluetooth.removeBody":
    "{address} nie będzie już odblokowywać asystenta, gdy urządzenie lub OpenBot są zablokowane.",
  "mobile.assistant.bluetooth.pairedTitle": "Sparowane urządzenia audio",
  "mobile.assistant.bluetooth.pairedFooter":
    "Najpierw sparuj zestaw słuchawkowy w ustawieniach Bluetooth Androida, a potem dotknij go tutaj, aby zaufać jego adresowi MAC.",
  "mobile.assistant.bluetooth.nonePaired": "Nie znaleziono sparowanych urządzeń audio Bluetooth.",
  "mobile.assistant.bluetooth.connected": "Połączono",
  "mobile.assistant.bluetooth.refresh": "Odśwież urządzenia",
  "mobile.assistant.passcode.title": "Hasło głosowe",
  "mobile.assistant.passcode.footer":
    "Opcjonalne wypowiadane hasło odblokowujące asystenta przy blokadzie bez połączonego zaufanego zestawu Bluetooth. Sprawdzane lokalnie na tym telefonie.",
  "mobile.assistant.passcode.setup": "Ustaw hasło głosowe",
  "mobile.assistant.passcode.change": "Zmień hasło głosowe",
  "mobile.assistant.passcode.set": "Wł.",
  "mobile.assistant.passcode.off": "Wył.",
  "mobile.assistant.passcode.remove": "Usuń hasło głosowe",
  "mobile.assistant.passcode.removeTitle": "Usunąć hasło głosowe?",
  "mobile.assistant.passcode.removeBody":
    "Bez hasła głosowego asystent będzie działać tylko po odblokowaniu lub po połączeniu z zaufanym urządzeniem Bluetooth.",
  "mobile.assistant.passcode.fieldLabel": "Hasło wypowiadane",
  "mobile.assistant.passcode.placeholder": "Dwa lub trzy proste słowa",
  "mobile.assistant.passcode.hint": "Użyj co najmniej 3 liter lub cyfr. Interpunkcja i wielkość liter są ignorowane.",
  "mobile.assistant.passcode.saveFailed": "Nie udało się zapisać hasła głosowego.",
  "mobile.assistant.passcode.say": "Powiedz swoje hasło.",
  "mobile.assistant.passcode.checking": "Sprawdzanie hasła…",
  "mobile.assistant.passcode.wrong": "Błędne hasło. Spróbuj ponownie.",
  "mobile.assistant.passcode.lockedOut": "Zbyt wiele nieudanych prób. Odblokuj OpenBot, aby kontynuować.",
  "mobile.assistant.locked.unlockFirst": "Najpierw odblokuj OpenBot.",
  "mobile.assistant.noAgent": "Najpierw wybierz agenta w OpenBot.",
  "mobile.assistant.viewOnly": "Ten agent ma dostęp tylko do podglądu.",
  "mobile.assistant.voiceUnavailable": "Najpierw skonfiguruj głos telefonu w ustawieniach głosu OpenBot.",
} as const satisfies PartialTranslation<typeof source>;
