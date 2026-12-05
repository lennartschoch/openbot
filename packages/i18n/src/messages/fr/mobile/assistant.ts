import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "Assistant",
  "mobile.assistant.settings.unsupported": "L’assistant Android n’est disponible que sur Android.",
  "mobile.assistant.settings.systemTitle": "Assistant système",
  "mobile.assistant.settings.systemFooter":
    "Choisissez OpenBot comme assistant numérique par défaut. Pour l’utiliser depuis un casque écran verrouillé, autorisez aussi l’assistant sur l’écran de verrouillage dans les réglages Android.",
  "mobile.assistant.settings.defaultAssistant": "Assistant numérique par défaut",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "Non défini",
  "mobile.assistant.settings.agentTitle": "Agent par défaut",
  "mobile.assistant.settings.agentFooter":
    "Cet agent répond en premier lorsque vous appelez l’assistant. Vous pouvez lui demander de passer à un autre agent du même serveur.",
  "mobile.assistant.settings.defaultAgent": "Agent",
  "mobile.assistant.settings.agentAuto": "Premier disponible",
  "mobile.assistant.bluetooth.title": "Appareils Bluetooth de confiance",
  "mobile.assistant.bluetooth.footer":
    "Lorsque l’un de ces casques appairés est activement connecté, l’assistant peut se déverrouiller en mains libres. Les appareils sont vérifiés strictement par adresse MAC Bluetooth.",
  "mobile.assistant.bluetooth.allowPermission": "Autoriser l’accès Bluetooth",
  "mobile.assistant.bluetooth.addDevice": "Ajouter un appareil de confiance",
  "mobile.assistant.bluetooth.requirePasscode": "Exiger quand même le code",
  "mobile.assistant.bluetooth.removeTitle": "Retirer {name} ?",
  "mobile.assistant.bluetooth.removeBody":
    "{address} ne déverrouillera plus l’assistant lorsque l’appareil ou OpenBot est verrouillé.",
  "mobile.assistant.bluetooth.pairedTitle": "Appareils audio appairés",
  "mobile.assistant.bluetooth.pairedFooter":
    "Appairez d’abord votre casque dans les réglages Bluetooth d’Android, puis touchez-le ici pour approuver son adresse MAC.",
  "mobile.assistant.bluetooth.nonePaired": "Aucun appareil audio Bluetooth appairé trouvé.",
  "mobile.assistant.bluetooth.connected": "Connecté",
  "mobile.assistant.bluetooth.refresh": "Actualiser",
  "mobile.assistant.passcode.title": "Code vocal",
  "mobile.assistant.passcode.footer":
    "Phrase parlée facultative pour déverrouiller l’assistant lorsqu’il est verrouillé sans casque Bluetooth de confiance connecté. Vérifiée localement sur ce téléphone.",
  "mobile.assistant.passcode.setup": "Définir un code vocal",
  "mobile.assistant.passcode.change": "Modifier le code vocal",
  "mobile.assistant.passcode.set": "Activé",
  "mobile.assistant.passcode.off": "Désactivé",
  "mobile.assistant.passcode.remove": "Supprimer le code vocal",
  "mobile.assistant.passcode.removeTitle": "Supprimer le code vocal ?",
  "mobile.assistant.passcode.removeBody":
    "Sans code vocal, l’assistant ne fonctionnera que déverrouillé ou connecté à un appareil Bluetooth de confiance.",
  "mobile.assistant.passcode.fieldLabel": "Code parlé",
  "mobile.assistant.passcode.placeholder": "Deux ou trois mots simples",
  "mobile.assistant.passcode.hint":
    "Utilisez au moins 3 lettres ou chiffres. La ponctuation et la casse sont ignorées.",
  "mobile.assistant.passcode.saveFailed": "Impossible d’enregistrer le code vocal.",
  "mobile.assistant.passcode.say": "Dites votre code.",
  "mobile.assistant.passcode.checking": "Vérification du code…",
  "mobile.assistant.passcode.wrong": "Code incorrect. Réessayez.",
  "mobile.assistant.passcode.lockedOut": "Trop d’essais échoués. Déverrouillez OpenBot pour continuer.",
  "mobile.assistant.locked.unlockFirst": "Déverrouillez d’abord OpenBot.",
  "mobile.assistant.noAgent": "Choisissez d’abord un agent dans OpenBot.",
  "mobile.assistant.viewOnly": "Cet agent est en lecture seule.",
  "mobile.assistant.voiceUnavailable": "Configurez d’abord la voix du téléphone dans les réglages vocaux d’OpenBot.",
} as const satisfies PartialTranslation<typeof source>;
