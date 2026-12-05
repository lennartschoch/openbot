import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "アシスタント",
  "mobile.assistant.settings.unsupported": "AndroidアシスタントはAndroid端末でのみ利用できます。",
  "mobile.assistant.settings.systemTitle": "システムアシスタント",
  "mobile.assistant.settings.systemFooter":
    "OpenBotをデフォルトのデジタルアシスタントに設定してください。ロック中にヘッドセットから使うには、Android設定でロック画面でのアシスタントも許可してください。",
  "mobile.assistant.settings.defaultAssistant": "デフォルトのデジタルアシスタント",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "未設定",
  "mobile.assistant.settings.agentTitle": "デフォルトエージェント",
  "mobile.assistant.settings.agentFooter":
    "アシスタント起動時に最初に返答するエージェントです。同じサーバー内の別エージェントへの切り替えも音声で頼めます。",
  "mobile.assistant.settings.defaultAgent": "エージェント",
  "mobile.assistant.settings.agentAuto": "最初の利用可能",
  "mobile.assistant.bluetooth.title": "信頼済みBluetoothデバイス",
  "mobile.assistant.bluetooth.footer":
    "登録済みのヘッドセットが接続中のとき、ハンズフリーでアシスタントのロックを解除できます。ハードウェアBluetooth MACアドレスで厳密に検証します。",
  "mobile.assistant.bluetooth.allowPermission": "Bluetoothアクセスを許可",
  "mobile.assistant.bluetooth.addDevice": "信頼済みデバイスを追加",
  "mobile.assistant.bluetooth.requirePasscode": "パスコードも必須にする",
  "mobile.assistant.bluetooth.removeTitle": "{name}を削除しますか？",
  "mobile.assistant.bluetooth.removeBody": "ロック中に{address}でアシスタントを解除できなくなります。",
  "mobile.assistant.bluetooth.pairedTitle": "ペアリング済みオーディオ機器",
  "mobile.assistant.bluetooth.pairedFooter":
    "先にAndroidのBluetooth設定でヘッドセットをペアリングしてから、ここでMACアドレスを信頼リストに追加してください。",
  "mobile.assistant.bluetooth.nonePaired": "ペアリング済みのBluetoothオーディオ機器が見つかりません。",
  "mobile.assistant.bluetooth.connected": "接続済み",
  "mobile.assistant.bluetooth.refresh": "デバイスを更新",
  "mobile.assistant.passcode.title": "音声パスコード",
  "mobile.assistant.passcode.footer":
    "ロック中に信頼済みBluetoothヘッドセットが未接続の場合に解除するための音声フレーズです。この端末内でローカル検証されます。",
  "mobile.assistant.passcode.setup": "音声パスコードを設定",
  "mobile.assistant.passcode.change": "音声パスコードを変更",
  "mobile.assistant.passcode.set": "オン",
  "mobile.assistant.passcode.off": "オフ",
  "mobile.assistant.passcode.remove": "音声パスコードを削除",
  "mobile.assistant.passcode.removeTitle": "音声パスコードを削除しますか？",
  "mobile.assistant.passcode.removeBody":
    "音声パスコードがない場合、ロック解除中または信頼済みBluetoothデバイス接続時のみ利用できます。",
  "mobile.assistant.passcode.fieldLabel": "音声パスコード",
  "mobile.assistant.passcode.placeholder": "言いやすい2〜3語",
  "mobile.assistant.passcode.hint": "3文字以上の英数字を使ってください。記号と大文字・小文字は無視されます。",
  "mobile.assistant.passcode.saveFailed": "音声パスコードを保存できませんでした。",
  "mobile.assistant.passcode.say": "パスコードを話してください。",
  "mobile.assistant.passcode.checking": "パスコードを確認中…",
  "mobile.assistant.passcode.wrong": "パスコードが違います。もう一度お試しください。",
  "mobile.assistant.passcode.lockedOut": "失敗回数が多すぎます。OpenBotのロックを解除してください。",
  "mobile.assistant.locked.unlockFirst": "先にOpenBotのロックを解除してください。",
  "mobile.assistant.noAgent": "先にOpenBotでエージェントを選択してください。",
  "mobile.assistant.viewOnly": "このエージェントは閲覧専用です。",
  "mobile.assistant.voiceUnavailable": "先にOpenBotの音声設定で通話音声を設定してください。",
} as const satisfies PartialTranslation<typeof source>;
