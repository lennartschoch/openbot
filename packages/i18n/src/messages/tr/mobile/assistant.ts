import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "Asistan",
  "mobile.assistant.settings.unsupported": "Android Asistanı yalnızca Android cihazlarda kullanılabilir.",
  "mobile.assistant.settings.systemTitle": "Sistem asistanı",
  "mobile.assistant.settings.systemFooter":
    "OpenBot’u varsayılan dijital asistanınız olarak seçin. Ekran kilitliyken kulaklıktan kullanmak için Android ayarlarında kilit ekranı asistanına da izin verin.",
  "mobile.assistant.settings.defaultAssistant": "Varsayılan dijital asistan",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "Ayarlanmadı",
  "mobile.assistant.settings.agentTitle": "Varsayılan ajan",
  "mobile.assistant.settings.agentFooter":
    "Asistanı çağırdığınızda ilk bu ajan yanıt verir. Aynı sunucudaki başka bir ajana geçmesini isteyebilirsiniz.",
  "mobile.assistant.settings.defaultAgent": "Ajan",
  "mobile.assistant.settings.agentAuto": "İlk uygun olan",
  "mobile.assistant.bluetooth.title": "Güvenilen Bluetooth cihazları",
  "mobile.assistant.bluetooth.footer":
    "Bu eşleşmiş kulaklıklardan biri aktif olarak bağlıyken asistan eller serbest açılabilir. Cihazlar yalnızca donanım Bluetooth MAC adresiyle doğrulanır.",
  "mobile.assistant.bluetooth.allowPermission": "Bluetooth erişimine izin ver",
  "mobile.assistant.bluetooth.addDevice": "Güvenilen cihaz ekle",
  "mobile.assistant.bluetooth.requirePasscode": "Yine de sesli parola iste",
  "mobile.assistant.bluetooth.removeTitle": "{name} kaldırılsın mı?",
  "mobile.assistant.bluetooth.removeBody":
    "Cihaz veya OpenBot kilitliyken {address} artık asistanın kilidini açmayacak.",
  "mobile.assistant.bluetooth.pairedTitle": "Eşleşmiş ses cihazları",
  "mobile.assistant.bluetooth.pairedFooter":
    "Önce kulaklığınızı Android Bluetooth ayarlarında eşleştirin, ardından MAC adresine güvenmek için buradan dokunun.",
  "mobile.assistant.bluetooth.nonePaired": "Eşleşmiş Bluetooth ses cihazı bulunamadı.",
  "mobile.assistant.bluetooth.connected": "Bağlı",
  "mobile.assistant.bluetooth.refresh": "Cihazları yenile",
  "mobile.assistant.passcode.title": "Sesli parola",
  "mobile.assistant.passcode.footer":
    "Kilitliyken ve güvenilen Bluetooth kulaklık bağlı değilken asistanı açmak için isteğe bağlı sözlü ifade. Bu telefonda yerel olarak doğrulanır.",
  "mobile.assistant.passcode.setup": "Sesli parola ayarla",
  "mobile.assistant.passcode.change": "Sesli parolayı değiştir",
  "mobile.assistant.passcode.set": "Açık",
  "mobile.assistant.passcode.off": "Kapalı",
  "mobile.assistant.passcode.remove": "Sesli parolayı kaldır",
  "mobile.assistant.passcode.removeTitle": "Sesli parola kaldırılsın mı?",
  "mobile.assistant.passcode.removeBody":
    "Sesli parola olmadan asistan yalnızca kilit açıkken veya güvenilen bir Bluetooth cihazı bağlıyken çalışır.",
  "mobile.assistant.passcode.fieldLabel": "Sözlü parola",
  "mobile.assistant.passcode.placeholder": "İki veya üç kolay kelime",
  "mobile.assistant.passcode.hint": "En az 3 harf veya rakam kullanın. Noktalama ve büyük/küçük harf yok sayılır.",
  "mobile.assistant.passcode.saveFailed": "Sesli parola kaydedilemedi.",
  "mobile.assistant.passcode.say": "Parolanızı söyleyin.",
  "mobile.assistant.passcode.checking": "Parola kontrol ediliyor…",
  "mobile.assistant.passcode.wrong": "Yanlış parola. Tekrar deneyin.",
  "mobile.assistant.passcode.lockedOut": "Çok fazla hatalı deneme. Devam etmek için OpenBot kilidini açın.",
  "mobile.assistant.locked.unlockFirst": "Önce OpenBot kilidini açın.",
  "mobile.assistant.noAgent": "Önce OpenBot’ta bir ajan seçin.",
  "mobile.assistant.viewOnly": "Bu ajan yalnızca görüntülenebilir.",
  "mobile.assistant.voiceUnavailable": "Önce OpenBot Ses ayarlarında Telefon Sesini kurun.",
} as const satisfies PartialTranslation<typeof source>;
