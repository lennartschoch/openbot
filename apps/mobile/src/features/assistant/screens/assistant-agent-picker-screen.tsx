import { router } from "expo-router";
import { Typography } from "heroui-native";
import { useThemeColor } from "heroui-native/hooks";
import AudioWaveform from "lucide-react-native/icons/audio-waveform";
import Check from "lucide-react-native/icons/check";
import { useState } from "react";
import { View } from "react-native";
import { useCSSVariable } from "uniwind";
import { BloubAvatarThumbnail } from "@/features/agents/components/bloub-avatar";
import { useMobileSession } from "@/features/auth/context/mobile-session-context";
import {
  SettingsContent,
  SettingsNote,
  SettingsRow,
  SettingsSection,
} from "@/features/settings/components/settings-content";
import { useMobileWorkspaceSelector } from "@/features/workspace/context/mobile-workspace-context";
import { SheetFormField } from "@/shared/components/sheet-form-field";
import { haptics } from "@/shared/lib/haptics";
import { useText } from "@/shared/lib/text";
import {
  type AssistantAgentTarget,
  saveAssistantDefaultAgent,
  useAssistantSettings,
} from "../model/assistant-settings";

const ROW_PICTURE = 32;

export function AssistantAgentPickerScreen() {
  const { t } = useText();
  const { session } = useMobileSession();
  const ink = String(useThemeColor("foreground"));
  const muted = String(useCSSVariable("--openbot-text-grouped-secondary"));
  const servers = useMobileWorkspaceSelector((current) => current.servers);
  const agents = useMobileWorkspaceSelector((current) => current.agents);
  const target = useAssistantSettings((state) => state.defaultAgent);
  const ready = useAssistantSettings((state) => state.ready);
  const [search, setSearch] = useState("");
  const apiUrl = session?.apiUrl;
  const userId = session?.user.id;

  const words = search.trim().toLocaleLowerCase().split(/\s+/u).filter(Boolean);
  const groups = servers
    .map((server) => ({
      server,
      agents: agents.filter(
        (agent) =>
          agent.serverId === server.id &&
          words.every((word) => `${agent.name} ${server.name}`.toLocaleLowerCase().includes(word)),
      ),
    }))
    .filter((group) => group.agents.length > 0);

  const choose = (next: AssistantAgentTarget | null) => {
    if (!apiUrl || !userId || !ready) return;
    if (next?.serverId !== target?.serverId || next?.agentId !== target?.agentId) {
      void haptics.selection();
      void saveAssistantDefaultAgent(apiUrl, userId, next).catch(() => {
        void haptics.notification("error");
      });
    }
    if (router.canGoBack()) router.back();
  };

  const mark = <Check size={18} color={ink} />;

  return (
    <SettingsContent>
      <SheetFormField
        label={t("mobile.settings.shortcuts.search")}
        hideLabel
        appearance="soft"
        placeholder={t("mobile.settings.shortcuts.search")}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        value={search}
        onChangeText={setSearch}
      />
      {words.length === 0 ? (
        <SettingsSection>
          <SettingsRow
            checked={target === null}
            disclosure={false}
            disabled={!ready}
            leading={
              <View
                className="items-center justify-center rounded-full bg-grouped-border"
                style={{ width: ROW_PICTURE, height: ROW_PICTURE }}
              >
                <AudioWaveform size={16} color={muted} />
              </View>
            }
            trailing={target === null ? mark : null}
            onPress={() => choose(null)}
          >
            <Typography.Paragraph>{t("mobile.assistant.settings.agentAuto")}</Typography.Paragraph>
          </SettingsRow>
        </SettingsSection>
      ) : null}
      {agents.length === 0 ? (
        <SettingsNote>{t("mobile.settings.shortcuts.card.noAgents")}</SettingsNote>
      ) : groups.length === 0 ? (
        <SettingsNote>{t("mobile.settings.shortcuts.noMatches")}</SettingsNote>
      ) : (
        groups.map((group) => (
          <SettingsSection key={group.server.id} title={group.server.name}>
            {group.agents.map((agent) => {
              const checked = target?.serverId === agent.serverId && target.agentId === agent.id;
              return (
                <SettingsRow
                  key={agent.id}
                  checked={checked}
                  disclosure={false}
                  disabled={!ready}
                  leading={
                    <BloubAvatarThumbnail
                      agentId={agent.id}
                      serverId={agent.serverId}
                      hue={agent.avatarHue}
                      color={agent.avatarColor}
                      seed={agent.avatarSeed}
                      size={ROW_PICTURE}
                    />
                  }
                  trailing={checked ? mark : null}
                  onPress={() => choose({ serverId: agent.serverId, agentId: agent.id })}
                >
                  <Typography.Paragraph numberOfLines={2}>{agent.name}</Typography.Paragraph>
                </SettingsRow>
              );
            })}
          </SettingsSection>
        ))
      )}
    </SettingsContent>
  );
}
