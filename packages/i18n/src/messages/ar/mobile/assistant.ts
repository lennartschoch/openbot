import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "المساعد",
  "mobile.assistant.settings.unsupported": "مساعد Android متاح على أجهزة Android فقط.",
  "mobile.assistant.settings.systemTitle": "مساعد النظام",
  "mobile.assistant.settings.systemFooter":
    "اختر OpenBot كمساعد رقمي افتراضي. لاستخدامه من سماعة الرأس أثناء القفل، اسمح بالمساعد على شاشة القفل في إعدادات Android.",
  "mobile.assistant.settings.defaultAssistant": "المساعد الرقمي الافتراضي",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "غير محدد",
  "mobile.assistant.settings.agentTitle": "الوكيل الافتراضي",
  "mobile.assistant.settings.agentFooter":
    "يرد هذا الوكيل أولاً عند استدعاء المساعد. يمكنك أن تطلب منه التبديل إلى وكيل آخر على الخادم نفسه.",
  "mobile.assistant.settings.defaultAgent": "الوكيل",
  "mobile.assistant.settings.agentAuto": "أول متاح",
  "mobile.assistant.bluetooth.title": "أجهزة Bluetooth الموثوقة",
  "mobile.assistant.bluetooth.footer":
    "عند اتصال إحدى هذه السماعات المقترنة فعلياً، يمكن للمساعد الفتح دون استخدام اليدين. يتم التحقق من الأجهزة بدقة عبر عنوان MAC لجهاز Bluetooth.",
  "mobile.assistant.bluetooth.allowPermission": "السماح بالوصول إلى Bluetooth",
  "mobile.assistant.bluetooth.addDevice": "إضافة جهاز موثوق",
  "mobile.assistant.bluetooth.requirePasscode": "طلب رمز المرور أيضاً",
  "mobile.assistant.bluetooth.removeTitle": "إزالة {name}؟",
  "mobile.assistant.bluetooth.removeBody": "لن يفتح {address} المساعد بعد الآن أثناء قفل الجهاز أو OpenBot.",
  "mobile.assistant.bluetooth.pairedTitle": "أجهزة الصوت المقترنة",
  "mobile.assistant.bluetooth.pairedFooter":
    "اقرن سماعة الرأس في إعدادات Bluetooth في Android أولاً، ثم اضغط عليها هنا للوثوق بعنوان MAC الخاص بها.",
  "mobile.assistant.bluetooth.nonePaired": "لم يتم العثور على أجهزة صوت Bluetooth مقترنة.",
  "mobile.assistant.bluetooth.connected": "متصل",
  "mobile.assistant.bluetooth.refresh": "تحديث الأجهزة",
  "mobile.assistant.passcode.title": "رمز المرور الصوتي",
  "mobile.assistant.passcode.footer":
    "عبارة منطوقة اختيارية لفتح المساعد عند القفل وعدم اتصال سماعة Bluetooth موثوقة. يتم التحقق منها محلياً على هذا الهاتف.",
  "mobile.assistant.passcode.setup": "تعيين رمز مرور صوتي",
  "mobile.assistant.passcode.change": "تغيير رمز المرور الصوتي",
  "mobile.assistant.passcode.set": "مفعل",
  "mobile.assistant.passcode.off": "متوقف",
  "mobile.assistant.passcode.remove": "إزالة رمز المرور الصوتي",
  "mobile.assistant.passcode.removeTitle": "إزالة رمز المرور الصوتي؟",
  "mobile.assistant.passcode.removeBody":
    "بدون رمز مرور صوتي، سيعمل المساعد فقط عند فتح القفل أو الاتصال بجهاز Bluetooth موثوق.",
  "mobile.assistant.passcode.fieldLabel": "رمز المرور المنطوق",
  "mobile.assistant.passcode.placeholder": "كلمتان أو ثلاث كلمات سهلة",
  "mobile.assistant.passcode.hint": "استخدم 3 أحرف أو أرقام على الأقل. يتم تجاهل علامات الترقيم وحالة الأحرف.",
  "mobile.assistant.passcode.saveFailed": "تعذر حفظ رمز المرور الصوتي.",
  "mobile.assistant.passcode.say": "قل رمز المرور.",
  "mobile.assistant.passcode.checking": "جارٍ التحقق من رمز المرور…",
  "mobile.assistant.passcode.wrong": "رمز مرور خاطئ. حاول مرة أخرى.",
  "mobile.assistant.passcode.lockedOut": "محاولات فاشلة كثيرة جداً. افتح قفل OpenBot للمتابعة.",
  "mobile.assistant.locked.unlockFirst": "افتح قفل OpenBot أولاً.",
  "mobile.assistant.noAgent": "اختر وكيلاً في OpenBot أولاً.",
  "mobile.assistant.viewOnly": "هذا الوكيل للعرض فقط.",
  "mobile.assistant.voiceUnavailable": "أعدّ الصوت في إعدادات صوت OpenBot أولاً.",
} as const satisfies PartialTranslation<typeof source>;
