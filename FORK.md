# Fork releases

This fork builds releases from its own tree and publishes them on this repository. It does not
publish to Google Play, the App Store, or `openbot.run`. Nothing here is affiliated with
Synthetify Labs.

## Versions and tags

- `package.json` holds the desktop version. It starts at the upstream version, such as `0.63.0`.
- A fork release is `<base>-fork.<n>`, for example `0.63.0-fork.1`, and its tag is
  `fork-v0.63.0-fork.1`.
- `n` is global: it does not restart at 1 for a new upstream base. `0.63.0-fork.4` is followed by
  `0.64.0-fork.5`, as in the Paseo fork. The Android version code and the macOS update both need
  one number that only rises.
- The desktop app shows the full version.
- The mobile app keeps the upstream marketing version (`apps/mobile/app.json` `version`), because
  it follows the store train of upstream. `scripts/fork/apply-version.mjs` writes only
  `android.versionCode` and `ios.buildNumber`, from the fork version.

The Android version code is `(major*10^6 + minor*10^3 + patch) * 10000 + n`. `0.63.0-fork.3`
gives `630000003`, `0.64.0-fork.4` gives `640000004`. `n` must stay under 10,000, `minor` and
`patch` under 1000; the code reaches the Android limit of 2.1 billion near minor version 200.

## Cut a release

After an upstream release, one command syncs and releases:

```sh
node scripts/fork/sync-upstream.mjs --push
```

It merges the newest upstream release tag, writes `.fork/state.json`, bumps the
fork version, commits, tags `fork-v<version>` and pushes both. Exit code `2`
means the merge has conflicts: resolve them, `git add -A`, then run
`node scripts/fork/sync-upstream.mjs --continue --tag <tag> --push`.

For a release of fork-only fixes on the current upstream base:

```sh
node scripts/fork/cut-release.mjs --push
```

The scheduled sync task runs `/.agents/skills/fork-sync/SKILL.md`.

The tag starts `.github/workflows/fork-release.yml`. It builds:

- Linux desktop: `bun run dist:linux`, AppImage plus the update manifest.
- macOS desktop: `bun run dist:mac`, arm64. Signed with a self-signed certificate when
  `APPLE_CERTIFICATE` is set; otherwise unsigned, and macOS asks the user to open it once with a
  right-click.
- Android APK: `expo prebuild` and `gradlew assembleRelease`, signed with the fork key.
  `reactNativeArchitectures=arm64-v8a`, as in the Paseo fork: one ABI, no 32-bit or emulator
  libraries.

All assets go to one draft GitHub release, and the last job publishes it. A failed platform keeps
the release as a draft.

iOS and Windows are not built. Upstream signs them with App Store Connect and Azure Artifact
Signing credentials that a fork does not have.

## Repository secrets

| Secret | Use |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | The release keystore, base64 of the `.jks` file. Required. |
| `ANDROID_KEYSTORE_PASSWORD` | Store password. |
| `ANDROID_KEY_ALIAS` | Key alias inside the keystore. |
| `ANDROID_KEY_PASSWORD` | Key password. |
| `APPLE_CERTIFICATE` | Optional. Base64 `.p12` with the certificate and its private key. |
| `APPLE_CERTIFICATE_PASSWORD` | Password of that `.p12`. |
| `APPLE_ID`, `APPLE_PASSWORD`, `APPLE_TEAM_ID` | Optional, with a Developer ID certificate only. Turn on notarization. |

### macOS signing

`electron-builder.yml` says `mac.notarize: true`, which needs a paid Apple Developer ID. The
release workflow chooses the path from the secrets:

| Secrets | Result |
| --- | --- |
| none | Unsigned. Gatekeeper blocks the first open; no automatic update. |
| `APPLE_CERTIFICATE` + password | Signed with that certificate, not notarized. A self-signed Code Signing certificate from Keychain Access is enough: every build reuses it, so Squirrel.Mac accepts the next update, and the user right-clicks to open the first one. This path signs with `build/entitlements.fork.mac.plist`. |
| the two, plus `APPLE_ID`/`APPLE_PASSWORD`/`APPLE_TEAM_ID` | Signed and notarized with a Developer ID. First open works normally. |

A self-signed certificate has no provisioning profile. `build/entitlements.mac.plist` holds
`com.apple.developer.associated-domains` and `com.apple.developer.team-identifier`, which macOS
accepts only with an Apple-issued profile. AMFI kills a self-signed build that carries them at
launch (`Taskgated Invalid Signature`, `No matching profile found`). The fork path therefore uses
`build/entitlements.fork.mac.plist`, which has neither key. Offline builds use the same file:
`bun run package` and `bun run dist:mac` pass `--config.mac.entitlements`. App links to
`openbot.run` stay an upstream feature.

A self-signed certificate also has no Team ID. Under the hardened runtime, library validation then
stops the app from loading `Electron Framework` (dyld: "different Team IDs"), so the fork
entitlements, `build/entitlements.fork.mac.plist` and `build/entitlements.fork.mac.inherit.plist`
for the helpers, add `com.apple.security.cs.disable-library-validation`.

A self-signed certificate is not trusted by macOS until each Mac trusts it once, and it cannot
remove the quarantine warning, because only notarization does that:

```sh
# Once per Mac that runs the fork build:
security add-trusted-cert -r trustRoot -p codeSign -k ~/Library/Keychains/login.keychain-db .fork/openbot-fork-code-signing.crt
# Or Keychain Access: import the certificate, open it, Trust, "Always Trust", Code Signing.

# Once per download, because the build is not notarized:
xattr -dr com.apple.quarantine /Applications/OpenBot.app
```

The release workflow trusts the certificate on the runner itself, so CI does not need it.

macOS builds are arm64 only (`macos-26`). Intel Macs are not built.

If you make a new `.p12`, export it with the legacy algorithms. macOS `security import` cannot
read the OpenSSL 3 defaults (AES/PBES2) and fails with "MAC verification failed":

```sh
openssl pkcs12 -export -inkey key.pem -in cert.pem -name "OpenBot Fork" -out cert.p12 \
  -certpbe PBE-SHA1-3DES -keypbe PBE-SHA1-3DES -macalg sha1
```

Keep the certificate and its password outside the repository. Every build must use the same
certificate, or Squirrel.Mac refuses the update.

Use a specific key alias such as `openbot-release`. GitHub masks every occurrence of a
secret value in the logs, so a value like `fork` hides the word in every log line.

Create the Android key once and keep it safe. Every later APK must use it, or Android refuses the
update over an installed copy:

```sh
keytool -genkeypair -v -keystore fork-release.jks -alias fork \
  -keyalg RSA -keysize 4096 -validity 10000
base64 -i fork-release.jks | pbcopy   # paste into ANDROID_KEYSTORE_BASE64
```

The keystore is not in this repository and must not be committed. Back it up: losing it means the
next release has a different signature and every user must uninstall first.

## CI

Only the fork workflows run. Every workflow of upstream is disabled in the repository settings,
because it needs the release credentials of `nightly-labs`. GitHub has no per-workflow switch in
git: a workflow that a future upstream merge adds starts enabled. Disable it in
**Actions → workflow → Disable workflow**.

- `.github/workflows/account-image.yml` publishes `ghcr.io/lennartschoch/openbot-account`.
- `.github/workflows/fork-release.yml` builds the releases above.
- `.github/workflows/fork-docker.yml` builds `ghcr.io/lennartschoch/openbot` from a release.

## Back up the signing material

The private parts are not in this repository, and GitHub cannot give them back: repository
secrets are write-only, and no API returns a stored value. Keep a copy of the folder that holds
them (here `~/.config/openbot-fork/`) in a password manager:

| File | What it is | If it is lost |
| --- | --- | --- |
| `fork-release.jks` + `keystore.env` | Android release key and its passwords | The next APK has a different signature. Every installed copy must be uninstalled first. |
| `fork-signing.p12` + `apple-cert.env` | macOS signing identity and its password | A new identity, and Squirrel.Mac refuses updates over an installed copy. |
| `fork-signing.crt` + `fork-signing.key` | The pair behind the `.p12` | The `.p12` cannot be rebuilt from the secrets. |

The public halves are committed, so anyone can trust or verify a build without you:

| File | SHA-256 |
| --- | --- |
| `.fork/openbot-fork-code-signing.crt` | `D6:13:AA:E1:45:43:F8:21:83:74:A5:74:CF:ED:5F:85:5A:51:F4:E3:3C:C6:4B:E1:09:C6:8B:8E:EB:20:0F:70` |
| `.fork/openbot-fork-android.crt` | `57:98:E3:50:E1:F8:56:3F:A0:40:D9:D4:3F:27:7A:2C:12:01:38:BD:41:AC:9C:8B:3D:2F:17:F6:9B:70:D4:A1` |

A new certificate or key must change this table too.

## Sync with upstream

```sh
node scripts/fork/sync-upstream.mjs            # merges the newest upstream release tag
node scripts/fork/sync-upstream.mjs --tag v0.64.0
```

The script writes `.fork/state.json` with the upstream tag and commit that the tree contains, so a
release can report where it came from. Resolve conflicts by hand, then run
`node scripts/fork/apply-version.mjs --print` to check the base version.

## Differences from upstream that need care at each merge

- `apps/mobile/app.json`: fork identifiers, no `eas.projectId`, updates disabled. The package is
  `com.lennartschoch.openbot`. The scheme stays `openbot`, because the host emits
  `openbot://mobile-connect` QR links and a different scheme would break pairing.
  `scripts/fork/verify-fork-identity.mjs` enforces this: it runs inside `verifyFork` before a sync
  or fork-only release is pushed, and in the fork-release workflow before the APK builds. The
  v0.82.0 sync merge once resolved this file to upstream's side and shipped fork.43 to fork.47
  with the upstream application id.
- `apps/mobile/google-services.json` is absent. Push notifications over Firebase Cloud Messaging
  are not part of the fork. Android uses UnifiedPush (`push-notifications-android-v2`) instead.
  Keep the Android endpoint guard (`!(isAndroid ? endpoint : token)`) in
  `apps/mobile/src/features/push-notifications/use-push-notifications.ts` and never keep upstream's
  `if (deliverable && !token) return;` alongside it: `androidPushNotifications.deviceToken()` always
  returns `null`, so that line silently stops all Android host registrations. Also keep the
  `android-unified` branches in `src/main/push-notification-store.ts` (spreading `...base` so
  `threadReplies` survives host restarts), `src/main/push-notifications.ts`,
  `src/main/central-auth-manager.ts`, and `src/main/team-api/route-push-notifications.ts`.
  `bun run fork:verify` checks both mobile and host UnifiedPush paths and Team API capability
  limits; `sync-upstream.mjs`, `cut-release.mjs`, and `.github/workflows/fork-release.yml` run it
  before a release can be cut or built.
- **The prebuilt expo modules are source builds.** `expo-notifications` and `expo-camera` ship an
  `android.publication` block and a `local-maven-repo` AAR, and Expo's Gradle plugin then links the
  AAR instead of the sources — so neither `strip-google.mjs`'s source edits nor expo-camera's
  `barcodeScannerEnabled` flag would do anything (the first attempt at this shipped Firebase inside
  the unchanged AAR). `scripts/fork/strip-google.mjs` deletes the `publication` block from both and
  removes their `local-maven-repo`, which makes them Gradle projects. If an Expo bump adds another
  module that must be edited or flagged, it needs the same treatment.
- **No background refresh on Android.** `FORK_BACKGROUND_REFRESH_ENABLED = false` in
  `apps/mobile/src/features/background-refresh/background-refresh-native.android.ts`. Notifications
  come over UnifiedPush (ntfy), so upstream's `expo-background-task` refresh only warmed the
  workspace cache. It connected to every server each 15 minutes, and some runs held the phone awake
  for 30 minutes. With the switch off, `install` removes the WorkManager task that an earlier release
  registered, and the app loads the servers when it opens. Keep `expo-background-task` installed:
  that removal needs it. iOS is unchanged.
- **No analytics or telemetry leaves the app.** Four switches carry it, and a merge must keep all
  four: `FORK_ANALYTICS_ENABLED = false` in `apps/mobile/src/features/analytics/mobile-analytics.ts`,
  `FORK_FAILURE_REPORTS_ENABLED = false` in `apps/mobile/src/features/analytics/failure-reports.ts`
  and in `src/renderer/src/error-reports.ts` (product events *and* failure reports), the
  `analyticsEnabled = false` in `src/main/application-services.ts` (host events and its report
  queue), and `shouldEnableDesktopAnalytics() { return false }` in `src/renderer/src/analytics.ts`.
  `src/main/content-security-policy.ts` also drops `https://analytics.openbot.run` from
  `connect-src`, so a re-enabled sender still cannot reach upstream's collector; the upstream
  OpenPanel client id stays in the bundle but no client is ever constructed. Upstream's
  `apps/auth-api` FCM relay is not deployed — our account service is `account/`.
  Firebase is **not in the APK**: `scripts/fork/strip-google.mjs` (run by the Android job of
  `fork-release.yml`, and by `bun run fork:strip-google`) deletes `expo-notifications`' FCM
  transport — `ExpoFirebaseMessagingService`, `PushTokenModule`, `TopicSubscriptionModule`, the
  background remote-message task, `RemoteMessageSerializer`, `RemoteNotificationContent`,
  `FirebaseNotificationTrigger` — drops `com.google.firebase:firebase-messaging` from its
  `build.gradle` and the `MESSAGING_EVENT` service from its manifest, and removes our own
  `OpenBotMessagingService`.
  **The three native modules stay registered as stubs.** `expo-notifications` requires
  `ExpoPushTokenManager`, `ExpoTopicSubscriptionModule` and `ExpoBackgroundNotificationTasksModule`
  at module scope as its JavaScript bundle loads (`requireNativeModule`), so deleting them made every
  `import "expo-notifications"` throw `Cannot find native module 'ExpoPushTokenManager'` and the app
  died at launch. `strip-google.mjs` writes Firebase-free Kotlin stubs under those names instead;
  they report the transport as unavailable when something calls them. Do not go back to deleting
  the modules.
  Channels, permissions, the `NotificationsService` receiver and the tap
  handling stay. The script fails the build when the upstream code it targets has moved, so an
  `expo-notifications` bump cannot silently bring Firebase back; check `strip-google`'s assertions
  when you bump it. What the strip removes with it: `firebase-installations`,
  `com.google.android.datatransport`, `play-services-*`, `com.google.android.c2dm.permission.RECEIVE`
  and the Play install-referrer permission.
  `strip-google.mjs` also writes with a fresh inode: Bun hardlinks `node_modules` from its download
  cache, so an in-place edit also rewrites the cache entry and a later install starts half stripped.
  ML Kit is **not in the APK** either. `expo-camera` stays — it draws the preview for the QR screen
  and the chat camera — but its barcode and document scanners are off (`"barcodeScannerEnabled":
  false` in `app.json`, and `apps/mobile/plugins/with-no-mlkit.js`, which also sets
  `expo.camera.document-scanner-enabled=false`). expo-camera then declares
  `com.google.mlkit:barcode-scanning`, `com.google.android.gms:play-services-code-scanner`,
  `androidx.camera:camera-mlkit-vision` and `play-services-mlkit-document-scanner` as `compileOnly`,
  so neither they nor their models nor their Play-services manifest entries are packaged, and the
  plugin marks `com.google.mlkit.vision.DEPENDENCIES` for removal from the merged manifest. QR
  decoding moved into the app: `qr-scanner.tsx` takes a silent still every 700 ms while the frame is
  live and `decode-qr-code.ts` decodes it with `jsqr` over the pixels that Skia reads (after a resize
  to 1024 px with `expo-image-manipulator`). Do not pass `barcodeScannerSettings` or
  `onBarcodeScanned` to a `CameraView`: the classes behind them are absent, so that path throws.
  The Android job passes both switches as `-P` properties to Gradle as well, because a command-line
  property wins over `gradle.properties` and one fork build shipped ML Kit when the property was
  missing from the generated file. The job then inspects the finished APK: it fails when
  `MlKitInitProvider`, `FirebaseInitProvider`, the document-scanner activity, or a `firebase-`/
  `play-services-mlkit-` resource is inside, and when one of the three notification modules is not.
- **The macOS host checks a pinned certificate, not an Apple team.** A self-signed certificate has
  no Apple anchor and no team identifier, so `scripts/host-installation.ts` and
  `scripts/host-manager-macos.ts` verify `certificate leaf = H"<SHA-1>"` instead. The SHA-1 is in
  `HOST_CERTIFICATE_SHA1`, the name in `HOST_CERTIFICATE_NAME`, and
  `scripts/host-signing-keychain.sh` finds the identity by the same hash. A new certificate must
  change all three, and the SHA-256 table above. Nothing in this repository builds
  `OpenBot-Host-*.pkg` yet, so these three files are unexecuted by CI.
- `apps/mobile/modules/android-notifications`: upstream owns the module (seal, keys, live updates);
  the fork keeps `NotificationPresenter.kt`, `AndroidNotificationsModule.kt` and
  `OpenBotUnifiedPushService.kt`, deletes `OpenBotMessagingService.kt` (FCM), and registers the
  UnifiedPush service in the manifest instead. Upstream refactors `SealedNotification.open`
  (now `open(sealed, keys): Opening`); a fork-only presenter must be adapted whenever it moves.
- `apps/mobile/modules/browser-keys/android/.../BrowserKeysModule.kt`: the fork renames the view
  property `enabled` to `keysEnabled`, because `BrowserKeysView` extends `LinearLayout` and a
  Kotlin `var enabled` collides with the inherited `View.setEnabled(boolean)` (upstream merged it
  uncompilable). Keep the rename; the JS `Prop("enabled")` name is unchanged.
- `apps/mobile/src/features/app-update/model/app-update.ts`: store links point at this repository.
- **Keep `lucide-react-native` in `apps/mobile/package.json`.** Upstream removed the dependency in
  #31313, which replaced lucide icons with OpenBot icons across clients, but the fork-only assistant
  screens (`apps/mobile/src/features/assistant/`) and swipe-to-archive
  (`thread-archive-swipe-row.tsx`) import per-icon paths such as
  `lucide-react-native/icons/audio-waveform`. The v0.90.0 sync merge dropped the declaration with
  upstream's removal, and the fork.59 and fork.60 Android builds then failed with
  `Unable to resolve "lucide-react-native/icons/audio-waveform"`. The old
  `patches/lucide-react-native@1.84.0.patch`, which added a `./context` export, is not needed:
  nothing imports `lucide-react-native/context` any more.
- `electron-builder.yml` keeps upstream's `publish.owner`/`repo`. The release workflow overrides
  them on the command line, so the file needs no edit.
- **Every release lookup reads `lennartschoch/openbot`, never `nightly-labs/openbot`.** Upstream
  released 0.65.0 while the fork was on 0.64.0-fork.13, and the desktop app offered that upstream
  version as a server update. A merge must keep these release lookups:
  - `RELEASE_REPOSITORY` in `src/main/host-release-service.ts`. The desktop's Server Settings panel
    and the server's own update check read this one feed.
  - `RELEASES` and `RELEASE_TAG_PREFIX` in `scripts/hosting/openbot-hosted-update` and in
    `scripts/install-server.sh`. The fork tags are `fork-v<version>`, not `v<version>`, and the
    version in the manifest is `-fork.<n>`, so neither script accepts only `x.y.z`.
  - `DOWNLOAD_URL` in `src/main/download-url.ts`, which the newer-database recovery and the archive watcher open.
  `newerRelease` in `src/main/host-release-service.ts` compares the fork build number on one base
  version: `-fork.14` is newer than `-fork.13`, and a plain release of that base is not newer than
  a fork build of it. Keep that too: with the upstream comparison the app offered the same version
  forever.
- `docker/compose.yaml`, `docker/instances/compose.yaml` and `docs/docker.md` name
  `ghcr.io/lennartschoch/openbot`, the fork image (amd64 only). The container asks its host to
  pull that image, so a merge must keep the name here too. `.github/workflows/fork-docker.yml`
  builds it from the AppImage of each published release, checks that AppImage against
  `latest-linux.yml`, starts the image once, and pushes `v<version>` and `latest`. A fork release
  runs it after the release is published; for a tag that is already out, run it alone:

  ```sh
  gh workflow run fork-docker.yml --ref main -f tag=fork-v<version>
  ```
- **A server does not update itself from a client.** `src/main/application-services.ts` builds no
  `HostedUpdateAdapter` (the file is deleted), so `host-update-v1` cannot ask root to install a
  release, and a container never asks its host. `HostReleaseService` still reads this fork's feed,
  as a read-only notice. A server updates by hand: `sudo openbot update`, the timer that stages a
  release and installs it at the next boot, or a newer image tag on the container host. Keep it off
  at each merge unless the fork controls the release that root would fetch.
- The provider runtime block list (`BLOCKED_VERSIONS_URL` in
  `src/main/provider-runtime-releases.ts`) reads this fork's `main`, not upstream's, so upstream
  cannot hold a provider runtime back in a fork install.
- **A server takes no provider runtime from a client or from itself.** `TeamApiProviders` in
  `src/main/team-api/dependencies.ts` carries `runtimeDownloads` only on a desktop host, and
  `route-providers.ts` answers `runtimesDownload` and `runtimesCancel` with 403 without it.
  `application-services.ts` builds the `ProviderRuntimeManager` of a server mode host or a hosted
  server with `downloads: false`: no update check, no download, Hermes included. A provider runs
  the CLI that the operator installed on the machine. Keep both off for servers at each merge.
- Upstream publishes a Linux arm64 AppImage. The fork builds Linux x64 only (`dist:linux`), so
  `latest-linux-arm64.yml` does not exist for arm64 servers. The update check reports an error
  there, and the arm64 install needs `dist:linux:arm64` added to `fork-release.yml` first.
- The account service lives in `account/`. Upstream's `apps/auth-api` stays only for merges.
- **Protocol 9 reads 384 capabilities, not 256.** `TEAM_PROTOCOL_CAPABILITY_LIMITS[9]` in
  `packages/contracts/src/team-protocol/capability-limits.ts`. The fork adds
  `push-notifications-android-v2` to the current list, and upstream 0.73.0 filled protocol 9 to
  exactly 256, so `0.73.0-fork.27` sent 257 and every fork host refused every client request with
  `400 unsupported_operation` ("The Team API operation is not supported."), while events still
  arrived. Keep 384 at each merge, and if upstream moves capabilities to a protocol 10, give that
  protocol room for the fork's extra one too. `bun run test:team-legacy-clients` fails when a list is
  over its limit: run it after each sync, because the fork does not run `ci.yml`. 384 names stay
  under the 8 KB protocol 9 header limit in `src/main/team-api/request-helpers.ts`; a higher limit
  needs that raised as well.

## Licence

The repository is under the PolyForm Noncommercial License 1.0.0. Keep `LICENSE` and `NOTICE`.
Distribution of free builds is permitted; commercial use needs the licence from `licenses@openbot.run`.
