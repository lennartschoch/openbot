import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "Assistente",
  "mobile.assistant.settings.unsupported": "L’assistente Android è disponibile solo sui dispositivi Android.",
  "mobile.assistant.settings.systemTitle": "Assistente di sistema",
  "mobile.assistant.settings.systemFooter":
    "Scegli OpenBot come assistente digitale predefinito. Per usarlo da un auricolare a schermo bloccato, consenti anche l’assistente nella schermata di blocco nelle impostazioni Android.",
  "mobile.assistant.settings.defaultAssistant": "Assistente digitale predefinito",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "Non impostato",
  "mobile.assistant.settings.agentTitle": "Agente predefinito",
  "mobile.assistant.settings.agentFooter":
    "Questo agente risponde per primo quando richiami l’assistente. Puoi chiedergli di passare a un altro agente sullo stesso server.",
  "mobile.assistant.settings.defaultAgent": "Agente",
  "mobile.assistant.settings.agentAuto": "Primo disponibile",
  "mobile.assistant.bluetooth.title": "Dispositivi Bluetooth attendibili",
  "mobile.assistant.bluetooth.footer":
    "Quando uno di questi auricolari associati è connesso attivamente, l’assistente può sbloccarsi a mani libere. I dispositivi sono verificati rigorosamente tramite indirizzo MAC Bluetooth.",
  "mobile.assistant.bluetooth.allowPermission": "Consenti accesso Bluetooth",
  "mobile.assistant.bluetooth.addDevice": "Aggiungi dispositivo attendibile",
  "mobile.assistant.bluetooth.requirePasscode": "Richiedi comunque il codice",
  "mobile.assistant.bluetooth.removeTitle": "Rimuovere {name}?",
  "mobile.assistant.bluetooth.removeBody":
    "{address} non sbloccherà più l’assistente quando il dispositivo o OpenBot sono bloccati.",
  "mobile.assistant.bluetooth.pairedTitle": "Dispositivi audio associati",
  "mobile.assistant.bluetooth.pairedFooter":
    "Associa prima l’auricolare nelle impostazioni Bluetooth di Android, poi toccalo qui per fidarti del suo indirizzo MAC.",
  "mobile.assistant.bluetooth.nonePaired": "Nessun dispositivo audio Bluetooth associato trovato.",
  "mobile.assistant.bluetooth.connected": "Connesso",
  "mobile.assistant.bluetooth.refresh": "Aggiorna dispositivi",
  "mobile.assistant.passcode.title": "Codice vocale",
  "mobile.assistant.passcode.footer":
    "Frase parlata facoltativa per sbloccare l’assistente quando è bloccato e non è connesso alcun auricolare Bluetooth attendibile. Verificata localmente su questo telefono.",
  "mobile.assistant.passcode.setup": "Imposta codice vocale",
  "mobile.assistant.passcode.change": "Cambia codice vocale",
  "mobile.assistant.passcode.set": "Attivo",
  "mobile.assistant.passcode.off": "Disattivo",
  "mobile.assistant.passcode.remove": "Rimuovi codice vocale",
  "mobile.assistant.passcode.removeTitle": "Rimuovere il codice vocale?",
  "mobile.assistant.passcode.removeBody":
    "Senza codice vocale, l’assistente funzionerà solo quando è sbloccato o connesso a un dispositivo Bluetooth attendibile.",
  "mobile.assistant.passcode.fieldLabel": "Codice parlato",
  "mobile.assistant.passcode.placeholder": "Due o tre parole semplici",
  "mobile.assistant.passcode.hint": "Usa almeno 3 lettere o numeri. Punteggiatura e maiuscole vengono ignorate.",
  "mobile.assistant.passcode.saveFailed": "Impossibile salvare il codice vocale.",
  "mobile.assistant.passcode.say": "Pronuncia il tuo codice.",
  "mobile.assistant.passcode.checking": "Verifica codice…",
  "mobile.assistant.passcode.wrong": "Codice errato. Riprova.",
  "mobile.assistant.passcode.lockedOut": "Troppi tentativi falliti. Sblocca OpenBot per continuare.",
  "mobile.assistant.locked.unlockFirst": "Sblocca prima OpenBot.",
  "mobile.assistant.noAgent": "Scegli prima un agente in OpenBot.",
  "mobile.assistant.viewOnly": "Questo agente è di sola lettura.",
  "mobile.assistant.voiceUnavailable": "Configura prima la voce del telefono nelle impostazioni vocali di OpenBot.",
} as const satisfies PartialTranslation<typeof source>;
