import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "עוזר",
  "mobile.assistant.settings.unsupported": "העוזר של Android זמין רק במכשירי Android.",
  "mobile.assistant.settings.systemTitle": "עוזר מערכת",
  "mobile.assistant.settings.systemFooter":
    "בחר ב-OpenBot כעוזר הדיגיטלי המוגדר כברירת מחדל. לשימוש מאוזנייה כשהמסך נעול, אפשר גם שימוש בעוזר במסך הנעילה בהגדרות Android.",
  "mobile.assistant.settings.defaultAssistant": "עוזר דיגיטלי ברירת מחדל",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "לא הוגדר",
  "mobile.assistant.settings.agentTitle": "סוכן ברירת מחדל",
  "mobile.assistant.settings.agentFooter":
    "סוכן זה עונה ראשון בעת הפעלת העוזר. ניתן לבקש ממנו לעבור לסוכן אחר באותו שרת.",
  "mobile.assistant.settings.defaultAgent": "סוכן",
  "mobile.assistant.settings.agentAuto": "ראשון זמין",
  "mobile.assistant.bluetooth.title": "מכשירי Bluetooth מהימנים",
  "mobile.assistant.bluetooth.footer":
    "כאשר אחת מהאוזניות המשויכות האלה מחוברת באופן פעיל, העוזר יכול להיפתח ללא מגע. המכשירים מאומתים בקפדנות לפי כתובת MAC של Bluetooth.",
  "mobile.assistant.bluetooth.allowPermission": "אפשר גישה ל-Bluetooth",
  "mobile.assistant.bluetooth.addDevice": "הוסף מכשיר מהימן",
  "mobile.assistant.bluetooth.requirePasscode": "דרוש בכל זאת סיסמה קולית",
  "mobile.assistant.bluetooth.removeTitle": "להסיר את {name}?",
  "mobile.assistant.bluetooth.removeBody": "{address} לא יפתח עוד את העוזר כשהמכשיר או OpenBot נעולים.",
  "mobile.assistant.bluetooth.pairedTitle": "מכשירי שמע משויכים",
  "mobile.assistant.bluetooth.pairedFooter":
    "שייך תחילה את האוזנייה בהגדרות ה-Bluetooth של Android, ולאחר מכן הקש עליה כאן כדי לתת אמון בכתובת ה-MAC שלה.",
  "mobile.assistant.bluetooth.nonePaired": "לא נמצאו מכשירי שמע Bluetooth משויכים.",
  "mobile.assistant.bluetooth.connected": "מחובר",
  "mobile.assistant.bluetooth.refresh": "רענן מכשירים",
  "mobile.assistant.passcode.title": "סיסמה קולית",
  "mobile.assistant.passcode.footer":
    "ביטוי מדובר אופציונלי לפתיחת העוזר כשהטלפון נעול ואין אוזניית Bluetooth מהימנה מחוברת. מאומת מקומית במכשיר זה.",
  "mobile.assistant.passcode.setup": "הגדר סיסמה קולית",
  "mobile.assistant.passcode.change": "שנה סיסמה קולית",
  "mobile.assistant.passcode.set": "פעיל",
  "mobile.assistant.passcode.off": "כבוי",
  "mobile.assistant.passcode.remove": "הסר סיסמה קולית",
  "mobile.assistant.passcode.removeTitle": "להסיר את הסיסמה הקולית?",
  "mobile.assistant.passcode.removeBody":
    "ללא סיסמה קולית, העוזר יפעל רק כשהמכשיר פתוח או מחובר למכשיר Bluetooth מהימן.",
  "mobile.assistant.passcode.fieldLabel": "סיסמה מדוברת",
  "mobile.assistant.passcode.placeholder": "שתיים או שלוש מילים פשוטות",
  "mobile.assistant.passcode.hint": "השתמש בלפחות 3 אותיות או ספרות. סימני פיסוק ורישיות מתעלמים.",
  "mobile.assistant.passcode.saveFailed": "שמירת הסיסמה הקולית נכשלה.",
  "mobile.assistant.passcode.say": "אמור את הסיסמה שלך.",
  "mobile.assistant.passcode.checking": "בודק סיסמה…",
  "mobile.assistant.passcode.wrong": "סיסמה שגויה. נסה שוב.",
  "mobile.assistant.passcode.lockedOut": "יותר מדי ניסיונות שגויים. פתח את OpenBot כדי להמשיך.",
  "mobile.assistant.locked.unlockFirst": "פתח תחילה את OpenBot.",
  "mobile.assistant.noAgent": "בחר תחילה סוכן ב-OpenBot.",
  "mobile.assistant.viewOnly": "סוכן זה הוא לצפייה בלבד.",
  "mobile.assistant.voiceUnavailable": "הגדר תחילה את קול הטלפון בהגדרות הקול של OpenBot.",
} as const satisfies PartialTranslation<typeof source>;
