// Fails when the fork identity in apps/mobile/app.json is missing or wrong.
//
//   node scripts/fork/verify-fork-identity.mjs
//
// The v0.82.0 sync merge resolved app.json to upstream's side and dropped the fork
// identity patch (182190072f) without anyone noticing: fork.43 to fork.47 shipped
// with the upstream application id run.openbot.mobile. This check runs as part of
// `verifyFork` before a sync or fork-only release is pushed, and in the fork-release
// workflow before the APK is built, so a merge cannot silently undo the identity.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { pathToFileURL } from "node:url";

import { repoRootFromModule } from "./lib.mjs";

const APP_ID = "com.lennartschoch.openbot";

export function verifyForkIdentity(root) {
  const appPath = path.join(root, "apps", "mobile", "app.json");
  const parsed = JSON.parse(readFileSync(appPath, "utf8"));
  // Expo config files nest everything under a top-level "expo" key.
  const app = parsed.expo ?? parsed;
  const problems = [];

  function requireValue(label, actual, expected) {
    if (actual !== expected) {
      problems.push(`${label}: expected ${expected}, found ${JSON.stringify(actual)}`);
    }
  }

  requireValue("android.package", app.android?.package, APP_ID);
  requireValue("ios.bundleIdentifier", app.ios?.bundleIdentifier, APP_ID);

  // The extensions and their app group must sit next to the app, or the prebuild
  // writes targets that Android and iOS do not accept together.
  const plugins = app.plugins ?? [];
  for (const plugin of plugins) {
    const [name, options] = Array.isArray(plugin) ? plugin : [plugin, undefined];
    if (name === "expo-widgets") {
      requireValue("expo-widgets bundleIdentifier", options?.bundleIdentifier, `${APP_ID}.widgets`);
      requireValue("expo-widgets groupIdentifier", options?.groupIdentifier, `group.${APP_ID}`);
    }
    if (name === "./plugins/with-notification-service") {
      requireValue(
        "notification-service bundleIdentifier",
        options?.bundleIdentifier,
        `${APP_ID}.notification-service`,
      );
      requireValue("notification-service groupIdentifier", options?.groupIdentifier, `group.${APP_ID}`);
    }
    if (name === "./plugins/with-share-target") {
      requireValue("share-target appGroupId", options?.ios?.appGroupId, `group.${APP_ID}`);
      requireValue(
        "share-target extensionBundleIdentifier",
        options?.ios?.extensionBundleIdentifier,
        `${APP_ID}.ShareExtension`,
      );
    }
  }

  if (app.extra?.eas?.projectId) {
    problems.push("extra.eas.projectId: the fork has no EAS project");
  }
  if (app.updates?.enabled !== false) {
    problems.push("updates.enabled: the fork does not update over the air, it must stay false");
  }
  if (existsSync(path.join(root, "apps", "mobile", "google-services.json"))) {
    problems.push("apps/mobile/google-services.json: Firebase is not part of the fork");
  }

  if (problems.length > 0) {
    throw new Error(
      `The fork identity in apps/mobile/app.json is wrong:\n- ${problems.join("\n- ")}\n` +
        "Restore the fork identity patch (see FORK.md, 'fork identifiers') before releasing.",
    );
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  verifyForkIdentity(repoRootFromModule(import.meta.url));
  process.stdout.write("Fork identity verified.\n");
}
