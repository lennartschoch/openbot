import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "Asistente",
  "mobile.assistant.settings.unsupported": "El asistente de Android solo está disponible en dispositivos Android.",
  "mobile.assistant.settings.systemTitle": "Asistente del sistema",
  "mobile.assistant.settings.systemFooter":
    "Elige OpenBot como asistente digital predeterminado. Para usarlo desde un auricular con la pantalla bloqueada, permite también el asistente en la pantalla de bloqueo en los ajustes de Android.",
  "mobile.assistant.settings.defaultAssistant": "Asistente digital predeterminado",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "Sin configurar",
  "mobile.assistant.settings.agentTitle": "Agente predeterminado",
  "mobile.assistant.settings.agentFooter":
    "Este agente responde primero al invocar al asistente. Puedes pedirle que cambie a otro agente del mismo servidor.",
  "mobile.assistant.settings.defaultAgent": "Agente",
  "mobile.assistant.settings.agentAuto": "Primero disponible",
  "mobile.assistant.bluetooth.title": "Dispositivos Bluetooth de confianza",
  "mobile.assistant.bluetooth.footer":
    "Cuando uno de estos auriculares vinculados está conectado activamente, el asistente puede desbloquearse con manos libres. Los dispositivos se verifican estrictamente por dirección MAC de Bluetooth.",
  "mobile.assistant.bluetooth.allowPermission": "Permitir acceso a Bluetooth",
  "mobile.assistant.bluetooth.addDevice": "Añadir dispositivo de confianza",
  "mobile.assistant.bluetooth.requirePasscode": "Seguir pidiendo código",
  "mobile.assistant.bluetooth.removeTitle": "¿Quitar {name}?",
  "mobile.assistant.bluetooth.removeBody":
    "{address} dejará de desbloquear el asistente cuando el teléfono o OpenBot estén bloqueados.",
  "mobile.assistant.bluetooth.pairedTitle": "Dispositivos de audio vinculados",
  "mobile.assistant.bluetooth.pairedFooter":
    "Vincula tu auricular primero en los ajustes de Bluetooth de Android y tócalo aquí para confiar en su dirección MAC.",
  "mobile.assistant.bluetooth.nonePaired": "No se encontraron dispositivos de audio Bluetooth vinculados.",
  "mobile.assistant.bluetooth.connected": "Conectado",
  "mobile.assistant.bluetooth.refresh": "Actualizar dispositivos",
  "mobile.assistant.passcode.title": "Código de voz",
  "mobile.assistant.passcode.footer":
    "Frase hablada opcional para desbloquear el asistente cuando está bloqueado y no hay un auricular Bluetooth de confianza conectado. Se verifica localmente en este teléfono.",
  "mobile.assistant.passcode.setup": "Configurar código de voz",
  "mobile.assistant.passcode.change": "Cambiar código de voz",
  "mobile.assistant.passcode.set": "Activado",
  "mobile.assistant.passcode.off": "Desactivado",
  "mobile.assistant.passcode.remove": "Quitar código de voz",
  "mobile.assistant.passcode.removeTitle": "¿Quitar código de voz?",
  "mobile.assistant.passcode.removeBody":
    "Sin código de voz, el asistente solo funcionará desbloqueado o conectado a un dispositivo Bluetooth de confianza.",
  "mobile.assistant.passcode.fieldLabel": "Código hablado",
  "mobile.assistant.passcode.placeholder": "Dos o tres palabras fáciles",
  "mobile.assistant.passcode.hint": "Usa al menos 3 letras o números. Se ignoran la puntuación y las mayúsculas.",
  "mobile.assistant.passcode.saveFailed": "No se pudo guardar el código de voz.",
  "mobile.assistant.passcode.say": "Di tu código.",
  "mobile.assistant.passcode.checking": "Comprobando código…",
  "mobile.assistant.passcode.wrong": "Código incorrecto. Inténtalo de nuevo.",
  "mobile.assistant.passcode.lockedOut": "Demasiados intentos fallidos. Desbloquea OpenBot para continuar.",
  "mobile.assistant.locked.unlockFirst": "Desbloquea OpenBot primero.",
  "mobile.assistant.noAgent": "Elige primero un agente en OpenBot.",
  "mobile.assistant.viewOnly": "Este agente es de solo lectura.",
  "mobile.assistant.voiceUnavailable": "Configura primero la voz del teléfono en los ajustes de voz de OpenBot.",
} as const satisfies PartialTranslation<typeof source>;
