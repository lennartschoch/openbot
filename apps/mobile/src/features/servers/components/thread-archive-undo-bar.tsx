import { Button, Typography } from "heroui-native";
import { View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useReducedMotion } from "@/shared/lib/motion";
import { useText } from "@/shared/lib/text";

export function ThreadArchiveUndoBar({
  visible,
  bottomOffset,
  onUndo,
}: {
  visible: boolean;
  bottomOffset: number;
  onUndo: () => void;
}) {
  const { t } = useText();
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  if (!visible) return null;
  return (
    <View
      pointerEvents="box-none"
      className="absolute items-center"
      style={{ bottom: bottomOffset, left: insets.left + 16, right: insets.right + 16 }}
    >
      <Animated.View
        entering={reduced ? undefined : FadeIn.duration(200)}
        exiting={reduced ? undefined : FadeOut.duration(150)}
        accessibilityLiveRegion="polite"
        className="h-10 max-w-full flex-row items-center gap-1 rounded-full border border-grouped-border bg-raised ps-4 pe-1"
      >
        <Typography type="body-sm" numberOfLines={1} className="shrink">
          {t("mobile.agent.attention.archived")}
        </Typography>
        <Button size="sm" variant="ghost" onPress={onUndo}>
          <Button.Label>{t("mobile.agent.attention.undo")}</Button.Label>
        </Button>
      </Animated.View>
    </View>
  );
}
