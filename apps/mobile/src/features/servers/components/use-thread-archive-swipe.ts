import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  GestureStateManager,
  type PanGesture,
  type PanGestureConfig,
  usePanGesture,
  useSimultaneousGestures,
} from "react-native-gesture-handler";
import type { SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { haptics } from "@/shared/lib/haptics";
import { isAndroid } from "@/shared/lib/platform";
import { END_X } from "@/shared/lib/text-direction";

export const ARCHIVE_REVEAL_DISTANCE = 96;
export const ARCHIVE_COMMIT_DISTANCE = 152;
const ARCHIVE_DISARM_DISTANCE = 136;

function thresholdFeedback() {
  void haptics.impact("light");
}

export function useThreadArchiveSwipe(onArchive: () => void, enabled: boolean, openingGesture?: PanGesture) {
  const swipeable = useRef<SwipeableMethods>(null);
  const onArchiveRef = useRef(onArchive);
  onArchiveRef.current = onArchive;
  const restOffset = useSharedValue(0);
  const origin = useSharedValue({ x: 0, y: 0 });
  const start = useSharedValue(0);
  const active = useSharedValue(false);
  const armed = useSharedValue(false);
  const feedbackPlayed = useSharedValue(false);
  const committing = useSharedValue(false);
  const [revealed, setRevealed] = useState(false);

  const close = useCallback(() => swipeable.current?.close(), []);
  const restore = useCallback(() => {
    if (restOffset.get() >= 0) swipeable.current?.close();
    else if (END_X === 1) swipeable.current?.openRight();
    else swipeable.current?.openLeft();
  }, [restOffset]);

  useEffect(() => {
    if (enabled) return;
    committing.set(false);
    if (revealed) swipeable.current?.close();
  }, [committing, enabled, revealed]);

  const commit = useCallback(
    (withHaptic = true) => {
      if (committing.get()) return;
      committing.set(true);
      if (withHaptic) void haptics.impact("light");
      swipeable.current?.close();
      onArchiveRef.current();
    },
    [committing],
  );

  const onWillOpen = () => {
    restOffset.set(-ARCHIVE_REVEAL_DISTANCE);
    setRevealed(true);
  };
  const onWillClose = () => {
    restOffset.set(0);
    setRevealed(false);
  };
  const onClose = () => {
    committing.set(false);
  };

  const config = useMemo<PanGestureConfig>(
    () => ({
      enabled,
      manualActivation: true,
      ...(openingGesture ? { block: openingGesture } : {}),
      onTouchesDown: (event) => {
        "worklet";
        if (active.get()) return;
        const touch = event.allTouches[0];
        if (!touch || event.numberOfTouches > 2 || committing.get()) {
          GestureStateManager.fail(event.handlerTag);
          return;
        }
        origin.set({ x: touch.absoluteX, y: touch.absoluteY });
      },
      onTouchesMove: (event) => {
        "worklet";
        if (active.get()) return;
        const touch = event.allTouches[0];
        if (!touch || event.numberOfTouches > 2) {
          GestureStateManager.fail(event.handlerTag);
          return;
        }
        const dx = (touch.absoluteX - origin.get().x) * END_X;
        const dy = touch.absoluteY - origin.get().y;
        if (Math.abs(dy) > 10) GestureStateManager.fail(event.handlerTag);
        else if (dx < -10 || (restOffset.get() < 0 && dx > 10)) GestureStateManager.activate(event.handlerTag);
        else if (dx > 10) GestureStateManager.fail(event.handlerTag);
      },
      onActivate: () => {
        "worklet";
        active.set(true);
        start.set(restOffset.get());
        armed.set(false);
        feedbackPlayed.set(false);
      },
      onUpdate: (event) => {
        "worklet";
        const distance = Math.max(0, -(start.get() + event.translationX * END_X));
        if (distance >= ARCHIVE_COMMIT_DISTANCE && !armed.get()) {
          armed.set(true);
          if (!feedbackPlayed.get()) {
            feedbackPlayed.set(true);
            scheduleOnRN(thresholdFeedback);
          }
        } else if (distance < ARCHIVE_DISARM_DISTANCE) armed.set(false);
      },
      onDeactivate: (event) => {
        "worklet";
        if (!event.canceled && armed.get()) scheduleOnRN(commit, false);
      },
      onFinalize: (event) => {
        "worklet";
        if (!active.get()) return;
        active.set(false);
        armed.set(false);
        if (event.canceled && !committing.get()) scheduleOnRN(restore);
      },
    }),
    [active, armed, commit, committing, enabled, feedbackPlayed, openingGesture, origin, restOffset, restore, start],
  );
  const gesture = usePanGesture(config);

  const guardOrigin = useSharedValue({ x: 0, y: 0 });
  const guardVertical = useSharedValue(false);
  const guardConfig = useMemo<PanGestureConfig>(
    () => ({
      enabled,
      manualActivation: true,
      onTouchesDown: (event) => {
        "worklet";
        const touch = event.allTouches[0];
        if (!touch || event.numberOfTouches > 1) return;
        guardOrigin.set({ x: touch.absoluteX, y: touch.absoluteY });
        guardVertical.set(false);
      },
      onTouchesMove: (event) => {
        "worklet";
        const touch = event.allTouches[0];
        if (!touch || guardVertical.get()) return;
        const dx = Math.abs(touch.absoluteX - guardOrigin.get().x);
        const dy = Math.abs(touch.absoluteY - guardOrigin.get().y);
        if (dx > 10 && dx > dy) GestureStateManager.fail(event.handlerTag);
        else if (dy > 10) guardVertical.set(true);
      },
    }),
    [enabled, guardOrigin, guardVertical],
  );
  const scrollGuard = usePanGesture(guardConfig);
  const guardedGesture = useSimultaneousGestures(gesture, scrollGuard);
  const swipeRequires = useMemo(
    () => [...(openingGesture ? [openingGesture] : []), ...(isAndroid ? [scrollGuard] : [])],
    [openingGesture, scrollGuard],
  );

  return {
    close,
    commit,
    detectorGesture: isAndroid ? guardedGesture : gesture,
    gesture,
    onClose,
    onWillClose,
    onWillOpen,
    revealed,
    swipeRequires,
    swipeable,
  };
}
