import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "Assistente",
  "mobile.assistant.settings.unsupported": "O assistente do Android está disponível apenas em dispositivos Android.",
  "mobile.assistant.settings.systemTitle": "Assistente do sistema",
  "mobile.assistant.settings.systemFooter":
    "Escolha o OpenBot como assistente digital padrão. Para usá-lo com um fone de ouvido na tela bloqueada, permita também o assistente na tela de bloqueio nas configurações do Android.",
  "mobile.assistant.settings.defaultAssistant": "Assistente digital padrão",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "Não definido",
  "mobile.assistant.settings.agentTitle": "Agente padrão",
  "mobile.assistant.settings.agentFooter":
    "Este agente responde primeiro quando você chama o assistente. Você pode pedir para mudar para outro agente no mesmo servidor.",
  "mobile.assistant.settings.defaultAgent": "Agente",
  "mobile.assistant.settings.agentAuto": "Primeiro disponível",
  "mobile.assistant.bluetooth.title": "Dispositivos Bluetooth confiáveis",
  "mobile.assistant.bluetooth.footer":
    "Quando um desses fones pareados estiver conectado ativamente, o assistente pode desbloquear sem usar as mãos. Os dispositivos são verificados estritamente pelo endereço MAC de Bluetooth.",
  "mobile.assistant.bluetooth.allowPermission": "Permitir acesso ao Bluetooth",
  "mobile.assistant.bluetooth.addDevice": "Adicionar dispositivo confiável",
  "mobile.assistant.bluetooth.requirePasscode": "Ainda exigir senha de voz",
  "mobile.assistant.bluetooth.removeTitle": "Remover {name}?",
  "mobile.assistant.bluetooth.removeBody":
    "{address} não desbloqueará mais o assistente enquanto o aparelho ou o OpenBot estiverem bloqueados.",
  "mobile.assistant.bluetooth.pairedTitle": "Dispositivos de áudio pareados",
  "mobile.assistant.bluetooth.pairedFooter":
    "Pareie seu fone primeiro nas configurações de Bluetooth do Android e toque nele aqui para confiar no endereço MAC.",
  "mobile.assistant.bluetooth.nonePaired": "Nenhum dispositivo de áudio Bluetooth pareado encontrado.",
  "mobile.assistant.bluetooth.connected": "Conectado",
  "mobile.assistant.bluetooth.refresh": "Atualizar dispositivos",
  "mobile.assistant.passcode.title": "Senha de voz",
  "mobile.assistant.passcode.footer":
    "Frase falada opcional para desbloquear o assistente quando bloqueado e sem fone Bluetooth confiável conectado. Verificada localmente neste celular.",
  "mobile.assistant.passcode.setup": "Definir senha de voz",
  "mobile.assistant.passcode.change": "Alterar senha de voz",
  "mobile.assistant.passcode.set": "Ativada",
  "mobile.assistant.passcode.off": "Desativada",
  "mobile.assistant.passcode.remove": "Remover senha de voz",
  "mobile.assistant.passcode.removeTitle": "Remover senha de voz?",
  "mobile.assistant.passcode.removeBody":
    "Sem senha de voz, o assistente só funcionará desbloqueado ou conectado a um dispositivo Bluetooth confiável.",
  "mobile.assistant.passcode.fieldLabel": "Senha falada",
  "mobile.assistant.passcode.placeholder": "Duas ou três palavras fáceis",
  "mobile.assistant.passcode.hint": "Use pelo menos 3 letras ou números. Pontuação e maiúsculas são ignoradas.",
  "mobile.assistant.passcode.saveFailed": "Não foi possível salvar a senha de voz.",
  "mobile.assistant.passcode.say": "Diga sua senha.",
  "mobile.assistant.passcode.checking": "Verificando senha…",
  "mobile.assistant.passcode.wrong": "Senha incorreta. Tente novamente.",
  "mobile.assistant.passcode.lockedOut": "Muitas tentativas incorretas. Desbloqueie o OpenBot para continuar.",
  "mobile.assistant.locked.unlockFirst": "Desbloqueie o OpenBot primeiro.",
  "mobile.assistant.noAgent": "Escolha um agente no OpenBot primeiro.",
  "mobile.assistant.viewOnly": "Este agente é somente leitura.",
  "mobile.assistant.voiceUnavailable": "Configure primeiro a voz do telefone nas configurações de voz do OpenBot.",
} as const satisfies PartialTranslation<typeof source>;
