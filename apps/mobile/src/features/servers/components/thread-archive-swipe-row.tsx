import { Typography } from "heroui-native";
import { useThemeColor } from "heroui-native/hooks";
import Archive from "lucide-react-native/icons/archive";
import type { PropsWithChildren } from "react";
import { Pressable, View } from "react-native";
import { GestureDetector, type PanGesture } from "react-native-gesture-handler";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { useReducedMotion } from "@/shared/lib/motion";
import { useText } from "@/shared/lib/text";
import { END_X } from "@/shared/lib/text-direction";
import { ARCHIVE_COMMIT_DISTANCE, ARCHIVE_REVEAL_DISTANCE, useThreadArchiveSwipe } from "./use-thread-archive-swipe";

function ArchiveAction({
  title,
  revealed,
  translation,
  onPress,
}: {
  title: string;
  revealed: boolean;
  translation: SharedValue<number>;
  onPress: () => void;
}) {
  const [accent, accentForeground] = useThemeColor(["accent", "accent-foreground"]);
  const reducedMotion = useReducedMotion();
  const { t } = useText();
  const actionStyle = useAnimatedStyle(() => {
    const distance = Math.max(0, -translation.get() * END_X);
    const shift =
      distance <= ARCHIVE_REVEAL_DISTANCE
        ? END_X * (ARCHIVE_REVEAL_DISTANCE - distance)
        : -END_X * ((distance - ARCHIVE_REVEAL_DISTANCE) / 2);
    return {
      opacity: Math.min(1, distance / 12),
      transform: [{ translateX: shift }],
    };
  });
  const pillStyle = useAnimatedStyle(() => {
    const distance = Math.max(0, -translation.get() * END_X);
    const scale = reducedMotion ? 1 : 0.86 + Math.min(1, distance / ARCHIVE_COMMIT_DISTANCE) * 0.14;
    return { transform: [{ scale }] };
  });

  return (
    <Animated.View
      className="w-24 items-center justify-center"
      style={actionStyle}
      accessibilityElementsHidden={!revealed}
      importantForAccessibility={revealed ? "auto" : "no-hide-descendants"}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("mobile.server.threads.archiveNamed", { title })}
        onPress={onPress}
        className="items-center justify-center"
        style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
      >
        <Animated.View
          className="min-h-11 w-[82px] items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5"
          style={[{ backgroundColor: accent, borderCurve: "continuous" }, pillStyle]}
        >
          <Archive color={String(accentForeground)} size={18} />
          <Typography.Paragraph
            type="body-xs"
            weight="semibold"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            style={{ color: accentForeground }}
          >
            {t("mobile.server.threads.close")}
          </Typography.Paragraph>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

export function ThreadArchiveSwipeRow({
  title,
  enabled = true,
  backgroundColor,
  openingGesture,
  onArchive,
  children,
}: PropsWithChildren<{
  title: string;
  enabled?: boolean;
  backgroundColor?: string;
  openingGesture?: PanGesture;
  onArchive: () => void;
}>) {
  const swipe = useThreadArchiveSwipe(onArchive, enabled, openingGesture);
  const { t } = useText();
  const renderArchive = (_progress: SharedValue<number>, translation: SharedValue<number>) => (
    <ArchiveAction
      title={title}
      revealed={swipe.revealed}
      translation={translation}
      onPress={() => swipe.commit(true)}
    />
  );

  return (
    <GestureDetector gesture={swipe.detectorGesture}>
      <ReanimatedSwipeable
        ref={swipe.swipeable}
        enabled={enabled}
        containerStyle={backgroundColor ? { backgroundColor, overflow: "hidden" } : { overflow: "hidden" }}
        childrenContainerStyle={backgroundColor ? { backgroundColor } : undefined}
        friction={1}
        overshootRight={END_X === 1}
        overshootLeft={END_X === -1}
        overshootFriction={1}
        rightThreshold={ARCHIVE_REVEAL_DISTANCE / 2}
        leftThreshold={ARCHIVE_REVEAL_DISTANCE / 2}
        simultaneousWith={swipe.gesture}
        requireToFail={swipe.swipeRequires.length > 0 ? swipe.swipeRequires : undefined}
        onSwipeableWillOpen={swipe.onWillOpen}
        onSwipeableWillClose={swipe.onWillClose}
        onSwipeableClose={swipe.onClose}
        renderRightActions={END_X === 1 ? renderArchive : undefined}
        renderLeftActions={END_X === -1 ? renderArchive : undefined}
      >
        <View
          pointerEvents={swipe.revealed ? "none" : "auto"}
          accessibilityElementsHidden={swipe.revealed}
          importantForAccessibility={swipe.revealed ? "no-hide-descendants" : "auto"}
        >
          {children}
        </View>
        {swipe.revealed ? (
          <Pressable
            className="absolute inset-0"
            accessibilityRole="button"
            accessibilityLabel={t("mobile.server.threads.closeArchiveAction", { title })}
            onPress={swipe.close}
          />
        ) : null}
      </ReanimatedSwipeable>
    </GestureDetector>
  );
}
