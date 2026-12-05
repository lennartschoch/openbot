import { router } from "expo-router";
import { Typography } from "heroui-native";
import Bluetooth from "lucide-react-native/icons/bluetooth";
import Bot from "lucide-react-native/icons/bot";
import KeyRound from "lucide-react-native/icons/key-round";
import Sparkles from "lucide-react-native/icons/sparkles";
import Trash2 from "lucide-react-native/icons/trash-2";
import { useCallback, useEffect, useState } from "react";
import { Alert, AppState, useColorScheme } from "react-native";
import { BloubAvatarThumbnail } from "@/features/agents/components/bloub-avatar";
import { useMobileSession } from "@/features/auth/context/mobile-session-context";
import {
  SettingsContent,
  SettingsNote,
  SettingsRow,
  SettingsSection,
} from "@/features/settings/components/settings-content";
import { SettingsSwitch } from "@/features/settings/components/settings-controls";
import { useMobileWorkspaceSelector } from "@/features/workspace/context/mobile-workspace-context";
import { haptics } from "@/shared/lib/haptics";
import { useText } from "@/shared/lib/text";
import {
  androidAssistantSupported,
  hasBluetoothConnectPermission,
  isDefaultAndroidAssistant,
  openAndroidAssistantSettings,
  requestBluetoothConnectPermission,
} from "../android-assistant-native";
import {
  loadAssistantSettings,
  removeAssistantPasscode,
  removeTrustedBluetoothDevice,
  setRequirePasscodeOnTrustedDevice,
  useAssistantSettings,
} from "../model/assistant-settings";

const AVATAR_SIZE = 28;
const ICON_SIZE = 18;

export function AssistantSettingsScreen() {
  const { t } = useText();
  const { session } = useMobileSession();
  const dark = useColorScheme() === "dark";
  const apiUrl = session?.apiUrl;
  const userId = session?.user.id;
  const ready = useAssistantSettings((state) => state.ready);
  const defaultAgentTarget = useAssistantSettings((state) => state.defaultAgent);
  const trustedDevices = useAssistantSettings((state) => state.trustedBluetoothDevices);
  const requirePasscodeOnTrusted = useAssistantSettings((state) => state.requirePasscodeOnTrustedDevice);
  const hasPasscode = useAssistantSettings((state) => state.hasPasscode);

  const chosenAgent = useMobileWorkspaceSelector((current) =>
    defaultAgentTarget
      ? (current.agents.find(
          (agent) => agent.serverId === defaultAgentTarget.serverId && agent.id === defaultAgentTarget.agentId,
        ) ?? null)
      : null,
  );
  const chosenServer = useMobileWorkspaceSelector((current) =>
    chosenAgent ? (current.servers.find((server) => server.id === chosenAgent.serverId) ?? null) : null,
  );

  const [isDefault, setIsDefault] = useState(() => isDefaultAndroidAssistant());
  const [btPermission, setBtPermission] = useState(() => hasBluetoothConnectPermission());

  const refreshSystemState = useCallback(() => {
    setIsDefault(isDefaultAndroidAssistant());
    setBtPermission(hasBluetoothConnectPermission());
  }, []);

  useEffect(() => {
    if (apiUrl && userId) void loadAssistantSettings(apiUrl, userId);
  }, [apiUrl, userId]);

  useEffect(() => {
    refreshSystemState();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refreshSystemState();
    });
    return () => subscription.remove();
  }, [refreshSystemState]);

  if (!androidAssistantSupported) {
    return (
      <SettingsContent>
        <SettingsNote>{t("mobile.assistant.settings.unsupported")}</SettingsNote>
      </SettingsContent>
    );
  }

  const handleRequestBluetooth = async () => {
    const granted = await requestBluetoothConnectPermission();
    setBtPermission(granted);
    if (granted) {
      void haptics.selection();
      router.push("/settings/assistant-bluetooth");
    } else {
      void haptics.notification("error");
    }
  };

  const handleRemoveDevice = (address: string, name: string) => {
    if (!apiUrl || !userId) return;
    Alert.alert(
      t("mobile.assistant.bluetooth.removeTitle", { name }),
      t("mobile.assistant.bluetooth.removeBody", { address }),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.remove"),
          style: "destructive",
          onPress: () => {
            void removeTrustedBluetoothDevice(apiUrl, userId, address).then((ok) => {
              void haptics.notification(ok ? "success" : "error");
            });
          },
        },
      ],
    );
  };

  const handleRemovePasscode = () => {
    if (!apiUrl || !userId) return;
    Alert.alert(t("mobile.assistant.passcode.removeTitle"), t("mobile.assistant.passcode.removeBody"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.remove"),
        style: "destructive",
        onPress: () => {
          void removeAssistantPasscode(apiUrl, userId).then((ok) => {
            void haptics.notification(ok ? "success" : "error");
          });
        },
      },
    ]);
  };

  return (
    <SettingsContent>
      <SettingsSection
        title={t("mobile.assistant.settings.systemTitle")}
        footer={t("mobile.assistant.settings.systemFooter")}
      >
        <SettingsRow
          leading={<Sparkles size={ICON_SIZE} color="#6960F1" />}
          value={t(isDefault ? "mobile.assistant.settings.defaultOn" : "mobile.assistant.settings.defaultOff")}
          onPress={() => {
            void haptics.selection();
            openAndroidAssistantSettings();
          }}
        >
          <Typography.Paragraph>{t("mobile.assistant.settings.defaultAssistant")}</Typography.Paragraph>
        </SettingsRow>
      </SettingsSection>

      <SettingsSection
        title={t("mobile.assistant.settings.agentTitle")}
        footer={t("mobile.assistant.settings.agentFooter")}
      >
        <SettingsRow
          disabled={!ready}
          leading={
            chosenAgent ? (
              <BloubAvatarThumbnail
                agentId={chosenAgent.id}
                serverId={chosenAgent.serverId}
                hue={chosenAgent.avatarHue}
                color={chosenAgent.avatarColor}
                seed={chosenAgent.avatarSeed}
                size={AVATAR_SIZE}
              />
            ) : (
              <Bot size={ICON_SIZE} color="#6960F1" />
            )
          }
          value={chosenAgent ? chosenAgent.name : t("mobile.assistant.settings.agentAuto")}
          supportingText={chosenServer?.name}
          onPress={() => router.push("/settings/assistant-agent")}
        >
          <Typography.Paragraph>{t("mobile.assistant.settings.defaultAgent")}</Typography.Paragraph>
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title={t("mobile.assistant.bluetooth.title")} footer={t("mobile.assistant.bluetooth.footer")}>
        {!btPermission ? (
          <SettingsRow
            leading={<Bluetooth size={ICON_SIZE} color="#6960F1" />}
            onPress={() => void handleRequestBluetooth()}
          >
            <Typography.Paragraph>{t("mobile.assistant.bluetooth.allowPermission")}</Typography.Paragraph>
          </SettingsRow>
        ) : (
          <>
            {trustedDevices.map((device) => (
              <SettingsRow
                key={device.address}
                disclosure={false}
                leading={<Bluetooth size={ICON_SIZE} color="#6960F1" />}
                supportingText={device.address}
                trailing={<Trash2 size={16} color="#EF4444" />}
                onPress={() => handleRemoveDevice(device.address, device.name)}
              >
                <Typography.Paragraph numberOfLines={1}>{device.name}</Typography.Paragraph>
              </SettingsRow>
            ))}
            <SettingsRow
              leading={<Bluetooth size={ICON_SIZE} color="#6960F1" />}
              onPress={() => router.push("/settings/assistant-bluetooth")}
            >
              <Typography.Paragraph>{t("mobile.assistant.bluetooth.addDevice")}</Typography.Paragraph>
            </SettingsRow>
            {trustedDevices.length > 0 && hasPasscode ? (
              <SettingsRow>
                <SettingsSwitch
                  value={requirePasscodeOnTrusted}
                  disabled={!ready || !apiUrl || !userId}
                  label={t("mobile.assistant.bluetooth.requirePasscode")}
                  dark={dark}
                  onValueChange={(next) => {
                    if (!apiUrl || !userId) return;
                    void setRequirePasscodeOnTrustedDevice(apiUrl, userId, next).then((ok) => {
                      if (!ok) void haptics.notification("error");
                    });
                  }}
                />
              </SettingsRow>
            ) : null}
          </>
        )}
      </SettingsSection>

      <SettingsSection title={t("mobile.assistant.passcode.title")} footer={t("mobile.assistant.passcode.footer")}>
        <SettingsRow
          disabled={!ready}
          leading={<KeyRound size={ICON_SIZE} color="#6960F1" />}
          value={t(hasPasscode ? "mobile.assistant.passcode.set" : "mobile.assistant.passcode.off")}
          onPress={() => router.push("/settings/assistant-passcode")}
        >
          <Typography.Paragraph>
            {t(hasPasscode ? "mobile.assistant.passcode.change" : "mobile.assistant.passcode.setup")}
          </Typography.Paragraph>
        </SettingsRow>
        {hasPasscode ? (
          <SettingsRow
            disclosure={false}
            disabled={!ready}
            leading={<Trash2 size={ICON_SIZE} color="#EF4444" />}
            onPress={handleRemovePasscode}
          >
            <Typography.Paragraph className="text-danger">{t("mobile.assistant.passcode.remove")}</Typography.Paragraph>
          </SettingsRow>
        ) : null}
      </SettingsSection>
    </SettingsContent>
  );
}
