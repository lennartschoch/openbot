import { requireOptionalNativeModule } from "expo";
import { expoGoOnAndroid } from "@/shared/lib/expo-go";
import type { BackgroundRefreshNative } from "./background-refresh-native.types";

/**
 * Fork: no background refresh on Android. Notifications come over UnifiedPush (ntfy), so the
 * refresh only warmed the workspace cache. It did that with a WorkManager task every 15 minutes
 * that connected to each server for up to 25 s, and some runs held the phone awake for 30 minutes.
 */
const FORK_BACKGROUND_REFRESH_ENABLED = false;

/** The name that `android-background-refresh.android.ts` registers the WorkManager task under. */
const TASK_NAME = "openbot-background-refresh";

/**
 * Removes the task that a release before this switch registered. The task stays defined, so a run
 * that WorkManager starts before the removal finds no refresh and unregisters itself.
 */
function removeScheduledTask(native: typeof import("./android-background-refresh.android")): void {
  native.androidBackgroundRefresh.install();
  const BackgroundTask: typeof import("expo-background-task") = require("expo-background-task");
  void BackgroundTask.unregisterTaskAsync(TASK_NAME).catch(() => undefined);
}

function load(): BackgroundRefreshNative | null {
  if (expoGoOnAndroid() || !requireOptionalNativeModule("ExpoBackgroundTask")) return null;
  const native: typeof import("./android-background-refresh.android") = require("./android-background-refresh.android");
  if (FORK_BACKGROUND_REFRESH_ENABLED) return native.androidBackgroundRefresh;
  return { install: () => removeScheduledTask(native), enable: () => () => undefined };
}

export const backgroundRefreshNative: BackgroundRefreshNative | null = load();
