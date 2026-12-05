import { Typography } from "heroui-native";
import { useThemeColor } from "heroui-native/hooks";
import Bluetooth from "lucide-react-native/icons/bluetooth";
import Check from "lucide-react-native/icons/check";
import RefreshCw from "lucide-react-native/icons/refresh-cw";
import { useCallback, useEffect, useState } from "react";
import { useMobileSession } from "@/features/auth/context/mobile-session-context";
import {
  SettingsContent,
  SettingsNote,
  SettingsRow,
  SettingsSection,
} from "@/features/settings/components/settings-content";
import { haptics } from "@/shared/lib/haptics";
import { useText } from "@/shared/lib/text";
import {
  type BluetoothAudioDevice,
  hasBluetoothConnectPermission,
  listBluetoothAudioDevices,
  requestBluetoothConnectPermission,
} from "../android-assistant-native";
import {
  addTrustedBluetoothDevice,
  removeTrustedBluetoothDevice,
  useAssistantSettings,
} from "../model/assistant-settings";

export function AssistantBluetoothScreen() {
  const { t } = useText();
  const { session } = useMobileSession();
  const ink = String(useThemeColor("foreground"));
  const apiUrl = session?.apiUrl;
  const userId = session?.user.id;
  const trusted = useAssistantSettings((state) => state.trustedBluetoothDevices);
  const [permitted, setPermitted] = useState(() => hasBluetoothConnectPermission());
  const [devices, setDevices] = useState<BluetoothAudioDevice[]>([]);

  const reload = useCallback(() => {
    const allowed = hasBluetoothConnectPermission();
    setPermitted(allowed);
    setDevices(allowed ? listBluetoothAudioDevices() : []);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const toggle = async (device: BluetoothAudioDevice) => {
    if (!apiUrl || !userId) return;
    const isTrusted = trusted.some((entry) => entry.address === device.address);
    const ok = isTrusted
      ? await removeTrustedBluetoothDevice(apiUrl, userId, device.address)
      : await addTrustedBluetoothDevice(apiUrl, userId, { address: device.address, name: device.name });
    void haptics.notification(ok ? "success" : "error");
  };

  if (!permitted) {
    return (
      <SettingsContent>
        <SettingsSection footer={t("mobile.assistant.bluetooth.footer")}>
          <SettingsRow
            leading={<Bluetooth size={18} color="#6960F1" />}
            onPress={() => {
              void requestBluetoothConnectPermission().then((granted) => {
                setPermitted(granted);
                if (granted) setDevices(listBluetoothAudioDevices());
              });
            }}
          >
            <Typography.Paragraph>{t("mobile.assistant.bluetooth.allowPermission")}</Typography.Paragraph>
          </SettingsRow>
        </SettingsSection>
      </SettingsContent>
    );
  }

  return (
    <SettingsContent>
      <SettingsSection
        title={t("mobile.assistant.bluetooth.pairedTitle")}
        footer={t("mobile.assistant.bluetooth.pairedFooter")}
      >
        {devices.length === 0 ? (
          <SettingsNote>{t("mobile.assistant.bluetooth.nonePaired")}</SettingsNote>
        ) : (
          devices.map((device) => {
            const isTrusted = trusted.some((entry) => entry.address === device.address);
            return (
              <SettingsRow
                key={device.address}
                checked={isTrusted}
                disclosure={false}
                leading={<Bluetooth size={18} color={device.connected ? "#22C55E" : "#6960F1"} />}
                value={device.connected ? t("mobile.assistant.bluetooth.connected") : undefined}
                supportingText={device.address}
                trailing={isTrusted ? <Check size={18} color={ink} /> : null}
                onPress={() => void toggle(device)}
              >
                <Typography.Paragraph numberOfLines={1}>{device.name}</Typography.Paragraph>
              </SettingsRow>
            );
          })
        )}
      </SettingsSection>
      <SettingsSection>
        <SettingsRow
          disclosure={false}
          leading={<RefreshCw size={18} color="#6960F1" />}
          onPress={() => {
            void haptics.selection();
            reload();
          }}
        >
          <Typography.Paragraph>{t("mobile.assistant.bluetooth.refresh")}</Typography.Paragraph>
        </SettingsRow>
      </SettingsSection>
    </SettingsContent>
  );
}
