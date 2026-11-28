### Changed

- The Android app no longer refreshes the servers in the background. Notifications still come over
  UnifiedPush (ntfy). Before, the app connected to every server each 15 minutes, and some runs kept
  the phone awake for 30 minutes. The app now loads the servers when you open it. An update removes
  the scheduled refresh task.
