import { router } from "expo-router";
import { usePreventRemove } from "expo-router/react-navigation";
import { Typography } from "heroui-native";
import { useState } from "react";
import { View } from "react-native";
import { useMobileSession } from "@/features/auth/context/mobile-session-context";
import { SettingsContent } from "@/features/settings/components/settings-content";
import { SheetFormField } from "@/shared/components/sheet-form-field";
import { SheetSaveAction } from "@/shared/components/sheet-save-action";
import { haptics } from "@/shared/lib/haptics";
import { useText } from "@/shared/lib/text";
import { isValidSpokenPasscode, saveAssistantPasscode } from "../model/assistant-settings";

export function AssistantPasscodeScreen() {
  const { t } = useText();
  const { session } = useMobileSession();
  const apiUrl = session?.apiUrl;
  const userId = session?.user.id;
  const [phrase, setPhrase] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  usePreventRemove(saving, () => undefined);

  const valid = isValidSpokenPasscode(phrase);

  const save = async () => {
    if (!apiUrl || !userId || !valid || saving) return;
    setSaving(true);
    setError(null);
    try {
      const ok = await saveAssistantPasscode(apiUrl, userId, phrase);
      if (!ok) {
        void haptics.notification("error");
        setError(t("mobile.assistant.passcode.saveFailed"));
        setSaving(false);
        return;
      }
      void haptics.notification("success");
      setSaving(false);
      router.back();
    } catch {
      void haptics.notification("error");
      setError(t("mobile.assistant.passcode.saveFailed"));
      setSaving(false);
    }
  };

  return (
    <SettingsContent>
      <SheetSaveAction
        dirty={Boolean(phrase.trim())}
        canSave={valid}
        pending={saving}
        label={t("common.save")}
        pendingLabel={t("common.saving")}
        onSave={() => void save()}
      />
      <View className="gap-2">
        <SheetFormField
          label={t("mobile.assistant.passcode.fieldLabel")}
          placeholder={t("mobile.assistant.passcode.placeholder")}
          value={phrase}
          editable={!saving}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onChangeText={(value) => {
            setPhrase(value);
            if (error) setError(null);
          }}
          onSubmitEditing={() => void save()}
        />
        <Typography.Paragraph type="body-xs" className="px-1 text-grouped-secondary">
          {t("mobile.assistant.passcode.hint")}
        </Typography.Paragraph>
        {error ? (
          <Typography.Paragraph type="body-xs" className="px-1 text-danger">
            {error}
          </Typography.Paragraph>
        ) : null}
      </View>
    </SettingsContent>
  );
}
