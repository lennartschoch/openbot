import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "Ассистент",
  "mobile.assistant.settings.unsupported": "Ассистент Android доступен только на устройствах Android.",
  "mobile.assistant.settings.systemTitle": "Системный ассистент",
  "mobile.assistant.settings.systemFooter":
    "Выберите OpenBot цифровым ассистентом по умолчанию. Для запуска с гарнитуры на заблокированном экране также разрешите ассистент на экране блокировки в настройках Android.",
  "mobile.assistant.settings.defaultAssistant": "Цифровой ассистент по умолчанию",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "Не задан",
  "mobile.assistant.settings.agentTitle": "Агент по умолчанию",
  "mobile.assistant.settings.agentFooter":
    "Этот агент отвечает первым при вызове ассистента. Вы можете попросить его переключиться на другого агента на том же сервере.",
  "mobile.assistant.settings.defaultAgent": "Агент",
  "mobile.assistant.settings.agentAuto": "Первый доступный",
  "mobile.assistant.bluetooth.title": "Доверенные устройства Bluetooth",
  "mobile.assistant.bluetooth.footer":
    "Когда одна из этих сопряжённых гарнитур активно подключена, ассистент разблокируется без рук. Устройства проверяются строго по аппаратному MAC-адресу Bluetooth.",
  "mobile.assistant.bluetooth.allowPermission": "Разрешить доступ к Bluetooth",
  "mobile.assistant.bluetooth.addDevice": "Добавить доверенное устройство",
  "mobile.assistant.bluetooth.requirePasscode": "Всё равно требовать кодовую фразу",
  "mobile.assistant.bluetooth.removeTitle": "Удалить {name}?",
  "mobile.assistant.bluetooth.removeBody":
    "{address} больше не будет разблокировать ассистент при заблокированном телефоне или OpenBot.",
  "mobile.assistant.bluetooth.pairedTitle": "Сопряжённые аудиоустройства",
  "mobile.assistant.bluetooth.pairedFooter":
    "Сначала выполните сопряжение гарнитуры в настройках Bluetooth Android, затем нажмите на неё здесь, чтобы доверять её MAC-адресу.",
  "mobile.assistant.bluetooth.nonePaired": "Сопряжённые Bluetooth-аудиоустройства не найдены.",
  "mobile.assistant.bluetooth.connected": "Подключено",
  "mobile.assistant.bluetooth.refresh": "Обновить список",
  "mobile.assistant.passcode.title": "Голосовой пароль",
  "mobile.assistant.passcode.footer":
    "Необязательная кодовая фраза для разблокировки ассистента без доверенной Bluetooth-гарнитуры. Проверяется локально на этом телефоне.",
  "mobile.assistant.passcode.setup": "Задать голосовой пароль",
  "mobile.assistant.passcode.change": "Изменить голосовой пароль",
  "mobile.assistant.passcode.set": "Вкл.",
  "mobile.assistant.passcode.off": "Выкл.",
  "mobile.assistant.passcode.remove": "Удалить голосовой пароль",
  "mobile.assistant.passcode.removeTitle": "Удалить голосовой пароль?",
  "mobile.assistant.passcode.removeBody":
    "Без голосового пароля ассистент будет работать только при разблокированном телефоне или подключённой доверенной гарнитуре Bluetooth.",
  "mobile.assistant.passcode.fieldLabel": "Кодовая фраза",
  "mobile.assistant.passcode.placeholder": "Два или три простых слова",
  "mobile.assistant.passcode.hint": "Минимум 3 буквы или цифры. Знаки препинания и регистр не учитываются.",
  "mobile.assistant.passcode.saveFailed": "Не удалось сохранить голосовой пароль.",
  "mobile.assistant.passcode.say": "Назовите кодовую фразу.",
  "mobile.assistant.passcode.checking": "Проверка пароля…",
  "mobile.assistant.passcode.wrong": "Неверный пароль. Попробуйте ещё раз.",
  "mobile.assistant.passcode.lockedOut": "Слишком много неверных попыток. Разблокируйте OpenBot для продолжения.",
  "mobile.assistant.locked.unlockFirst": "Сначала разблокируйте OpenBot.",
  "mobile.assistant.noAgent": "Сначала выберите агента в OpenBot.",
  "mobile.assistant.viewOnly": "Этот агент доступен только для просмотра.",
  "mobile.assistant.voiceUnavailable": "Сначала настройте голос телефона в настройках голоса OpenBot.",
} as const satisfies PartialTranslation<typeof source>;
