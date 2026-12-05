import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/assistant";

export const messages = {
  "mobile.assistant.settings.title": "어시스턴트",
  "mobile.assistant.settings.unsupported": "Android 어시스턴트는 Android 기기에서만 사용할 수 있습니다.",
  "mobile.assistant.settings.systemTitle": "시스템 어시스턴트",
  "mobile.assistant.settings.systemFooter":
    "OpenBot을 기본 디지털 어시스턴트로 선택하세요. 잠금 상태에서 헤드셋으로 사용하려면 Android 설정에서 잠금 화면 어시스턴트도 허용하세요.",
  "mobile.assistant.settings.defaultAssistant": "기본 디지털 어시스턴트",
  "mobile.assistant.settings.defaultOn": "OpenBot",
  "mobile.assistant.settings.defaultOff": "설정 안 됨",
  "mobile.assistant.settings.agentTitle": "기본 에이전트",
  "mobile.assistant.settings.agentFooter":
    "어시스턴트를 호출하면 이 에이전트가 먼저 응답합니다. 같은 서버의 다른 에이전트로 전환해 달라고 말할 수 있습니다.",
  "mobile.assistant.settings.defaultAgent": "에이전트",
  "mobile.assistant.settings.agentAuto": "첫 번째 사용 가능",
  "mobile.assistant.bluetooth.title": "신뢰하는 Bluetooth 기기",
  "mobile.assistant.bluetooth.footer":
    "페어링된 헤드셋 중 하나가 연결되어 있으면 핸즈프리로 잠금을 해제할 수 있습니다. 기기는 하드웨어 Bluetooth MAC 주소로만 엄격히 검증됩니다.",
  "mobile.assistant.bluetooth.allowPermission": "Bluetooth 권한 허용",
  "mobile.assistant.bluetooth.addDevice": "신뢰 기기 추가",
  "mobile.assistant.bluetooth.requirePasscode": "암호도 함께 요구",
  "mobile.assistant.bluetooth.removeTitle": "{name}을(를) 제거할까요?",
  "mobile.assistant.bluetooth.removeBody":
    "기기 또는 OpenBot이 잠긴 상태에서 {address}(으)로 더 이상 잠금을 해제하지 않습니다.",
  "mobile.assistant.bluetooth.pairedTitle": "페어링된 오디오 기기",
  "mobile.assistant.bluetooth.pairedFooter":
    "먼저 Android Bluetooth 설정에서 헤드셋을 페어링한 뒤 여기에서 눌러 MAC 주소를 신뢰 목록에 추가하세요.",
  "mobile.assistant.bluetooth.nonePaired": "페어링된 Bluetooth 오디오 기기가 없습니다.",
  "mobile.assistant.bluetooth.connected": "연결됨",
  "mobile.assistant.bluetooth.refresh": "기기 새로고침",
  "mobile.assistant.passcode.title": "음성 암호",
  "mobile.assistant.passcode.footer":
    "잠긴 상태에서 신뢰하는 Bluetooth 헤드셋이 연결되지 않았을 때 어시스턴트를 여는 선택적 음성 문구입니다. 이 휴대폰에서 로컬로 확인됩니다.",
  "mobile.assistant.passcode.setup": "음성 암호 설정",
  "mobile.assistant.passcode.change": "음성 암호 변경",
  "mobile.assistant.passcode.set": "켬",
  "mobile.assistant.passcode.off": "끔",
  "mobile.assistant.passcode.remove": "음성 암호 제거",
  "mobile.assistant.passcode.removeTitle": "음성 암호를 제거할까요?",
  "mobile.assistant.passcode.removeBody":
    "음성 암호가 없으면 잠금이 해제되었거나 신뢰하는 Bluetooth 기기에 연결된 경우에만 작동합니다.",
  "mobile.assistant.passcode.fieldLabel": "말하는 암호",
  "mobile.assistant.passcode.placeholder": "쉬운 단어 두세 개",
  "mobile.assistant.passcode.hint": "문자 또는 숫자를 3자 이상 입력하세요. 문장부호와 대소문자는 무시됩니다.",
  "mobile.assistant.passcode.saveFailed": "음성 암호를 저장할 수 없습니다.",
  "mobile.assistant.passcode.say": "암호를 말씀하세요.",
  "mobile.assistant.passcode.checking": "암호 확인 중…",
  "mobile.assistant.passcode.wrong": "암호가 틀렸습니다. 다시 시도하세요.",
  "mobile.assistant.passcode.lockedOut": "실패 횟수가 너무 많습니다. 계속하려면 OpenBot 잠금을 해제하세요.",
  "mobile.assistant.locked.unlockFirst": "먼저 OpenBot 잠금을 해제하세요.",
  "mobile.assistant.noAgent": "먼저 OpenBot에서 에이전트를 선택하세요.",
  "mobile.assistant.viewOnly": "이 에이전트는 보기 전용입니다.",
  "mobile.assistant.voiceUnavailable": "먼저 OpenBot 음성 설정에서 전화 음성을 설정하세요.",
} as const satisfies PartialTranslation<typeof source>;
