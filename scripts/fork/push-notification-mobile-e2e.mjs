import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHmac, timingSafeEqual } from "node:crypto";
import { isDynamicRecord, isString } from "@openbot/contracts/runtime-values";
import {
  ANDROID_UNIFIED_PUSH_NOTIFICATIONS_CODECS,
  ANDROID_UNIFIED_PUSH_NOTIFICATIONS_ROUTES,
} from "@openbot/contracts/team-protocol/push-notifications-android-v2";
import {
  decodeLiveActivityBytes,
  LIVE_ACTIVITY_NONCE_BYTES,
  LIVE_ACTIVITY_SECRET_BYTES,
  liveActivityHostSecret,
  liveActivityKeys,
} from "@openbot/team-client/live-activity-seal";
import { pushNotificationKeys, sealPushNotification } from "@openbot/team-client/push-notification-seal";
import { JSDOM } from "jsdom";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { readAndroidUnifiedPushRegistration } from "../../src/main/push-notification-store";

const ENDPOINT = "https://ntfy.example.com/openbot-topic?up=1";
const NEXT_ENDPOINT = "https://ntfy.example.com/openbot-topic-2?up=1";
const SERVER_ID = "server-home";
const SERVER_NAME = "Home";

const iosMode = process.argv.includes("--ios");

const state = {
  isAndroid: !iosMode,
  phoneSecret: new Uint8Array(LIVE_ACTIVITY_SECRET_BYTES).fill(7),
  endpoint: ENDPOINT,
  endpointListener: null,
  deviceToken: null,
  permission: null,
  permissionListeners: new Set(),
  writtenKeys: [],
  writtenUnreadable: null,
  removedKeys: false,
};

function installDom() {
  const dom = new JSDOM("<!doctype html><html><body></body></html>");
  const keys = ["window", "document", "HTMLElement", "Node", "IS_REACT_ACT_ENVIRONMENT"];
  const previous = new Map();
  for (const key of keys) previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    HTMLElement: dom.window.HTMLElement,
    Node: dom.window.Node,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  return () => {
    dom.window.close();
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  };
}

function registerMobileMocks() {
  Bun.plugin({
    name: "fork-unified-push-mobile-mocks",
    setup(build) {
      const modules = {
        "features/analytics/mobile-analytics.ts": () => ({
          mobileAnalytics: { track: () => undefined },
        }),
        "features/live-activity/model/live-activity-host.ts": () => ({
          useLiveActivityHost: () => ({ serverId: null, startedAt: null }),
        }),
        "features/live-activity/model/live-activity-keys.ts": () => ({
          loadLiveActivitySecret: async () => state.phoneSecret,
          liveActivityHostKeys: (phoneSecret, serverId) => {
            const secret = liveActivityHostSecret(phoneSecret, serverId);
            return { secret, keys: liveActivityKeys(secret) };
          },
        }),
        "features/settings/model/live-activities.ts": () => ({
          useLiveActivitiesPreference: () => ({ ready: true, enabled: false, saving: false }),
        }),
        "features/settings/model/notification-levels.ts": () => ({
          useSyncedNotificationLevels: (selector) => selector({ servers: {} }),
          effectiveServerNotificationSetting: () => ({ level: "all", mutedUntil: null }),
        }),
        "features/settings/model/push-notifications.ts": () => ({
          loadPushNotificationPreference: async () => undefined,
          mutedUntil: () => null,
          registeredSound: () => "openbot",
          setNotificationPermission: (permission) => {
            state.permission = permission;
            for (const listener of state.permissionListeners) listener();
          },
          usePushNotificationPreference: () => {
            const [, setTick] = React.useState(0);
            React.useEffect(() => {
              const listener = () => setTick((count) => count + 1);
              state.permissionListeners.add(listener);
              return () => {
                state.permissionListeners.delete(listener);
              };
            }, []);
            return {
              ready: true,
              enabled: true,
              permission: state.permission,
              preview: true,
              threadReplies: true,
              playSound: true,
              sound: "openbot",
              saving: false,
            };
          },
        }),
        "features/support/model/support-log.ts": () => ({
          supportLog: { add: () => undefined },
          supportLogValue: (error) => String(error),
        }),
        "shared/lib/platform.ts": () => ({
          isAndroid: state.isAndroid,
        }),
        "shared/lib/push-environment.ts": () => ({
          usePushEnvironment: () => "production",
        }),
        "shared/lib/text.ts": () => ({
          currentLocale: () => "en",
          useText: () => ({ t: (key) => key }),
        }),
        "features/push-notifications/push-notification-inbox.ts": () => ({
          drainPushNotificationInbox: () => [],
        }),
        "features/push-notifications/push-notifications-native.ts": () => ({
          pushNotificationsNative: {
            permission: async () => "granted",
            deviceToken: async () => state.deviceToken,
            onDeviceToken: () => () => undefined,
            writeKeys: (servers, unreadable) => {
              state.writtenKeys = [...servers];
              state.writtenUnreadable = unreadable;
            },
            removeKeys: () => {
              state.removedKeys = true;
            },
            previewSound: async () => undefined,
          },
        }),
        "features/push-notifications/unified-push.ts": () => {
          const unifiedPushNotifications = {
            permission: async () => "granted",
            deviceToken: async () => state.endpoint,
            onDeviceToken: (listener) => {
              state.endpointListener = listener;
              return () => {
                if (state.endpointListener === listener) state.endpointListener = null;
              };
            },
            writeKeys: (servers, unreadable) => {
              state.writtenKeys = [...servers];
              state.writtenUnreadable = unreadable;
            },
            removeKeys: () => undefined,
            previewSound: async () => undefined,
          };
          return {
            unifiedPushNotifications: state.isAndroid ? unifiedPushNotifications : null,
          };
        },
      };

      const escaped = Object.keys(modules)
        .map((name) => name.replaceAll(/[.*+?^${}()|[\]\\]/gu, "\\$&"))
        .join("|");
      const filter = new RegExp(`apps/mobile/src/(?:${escaped})$`, "u");
      build.onLoad({ filter }, (args) => {
        const normalized = args.path.replaceAll("\\", "/");
        const marker = "/apps/mobile/src/";
        const relative = normalized.slice(normalized.indexOf(marker) + marker.length);
        const factory = modules[relative];
        if (!factory) throw new Error(`Unexpected mocked module: ${args.path}`);
        return { exports: factory(), loader: "object" };
      });
    },
  });
}

function decodeOpenedNotification(parsed) {
  if (!isDynamicRecord(parsed)) return null;
  const { serverId, agentId, threadId, kind, title, body: text } = parsed;
  if (!isString(serverId) || !isString(agentId) || !isString(kind) || !isString(title) || !isString(text)) return null;
  if (threadId !== null && !isString(threadId)) return null;
  return { serverId, agentId, threadId, kind, title, body: text };
}

function openSealedNotification(sealed, key) {
  const raw = decodeLiveActivityBytes(sealed);
  const seal = decodeLiveActivityBytes(key.seal);
  const tagKey = decodeLiveActivityBytes(key.tag);
  if (!raw || !seal || !tagKey || raw.length <= LIVE_ACTIVITY_NONCE_BYTES + 16) return null;
  const body = raw.subarray(0, raw.length - 16);
  const tag = raw.subarray(raw.length - 16);
  const expected = createHmac("sha256", tagKey).update(body).digest().subarray(0, 16);
  if (!timingSafeEqual(expected, tag)) return null;
  const nonce = body.subarray(0, LIVE_ACTIVITY_NONCE_BYTES);
  const cipher = body.subarray(LIVE_ACTIVITY_NONCE_BYTES);
  const plain = Buffer.alloc(cipher.length);
  for (let offset = 0, counter = 0; offset < cipher.length; offset += 32, counter += 1) {
    const counterBytes = Buffer.alloc(4);
    counterBytes.writeUInt32BE(counter, 0);
    const stream = createHmac("sha256", seal)
      .update(Buffer.concat([nonce, counterBytes]))
      .digest();
    for (let index = 0; index < Math.min(32, cipher.length - offset); index += 1) {
      plain[offset + index] = (cipher[offset + index] ?? 0) ^ (stream[index] ?? 0);
    }
  }
  return decodeOpenedNotification(JSON.parse(plain.toString("utf8")));
}

async function flush() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

function resetState(isAndroid) {
  state.isAndroid = isAndroid;
  state.phoneSecret = new Uint8Array(LIVE_ACTIVITY_SECRET_BYTES).fill(7);
  state.endpoint = ENDPOINT;
  state.endpointListener = null;
  state.deviceToken = null;
  state.permission = null;
  state.permissionListeners.clear();
  state.writtenKeys = [];
  state.writtenUnreadable = null;
  state.removedKeys = false;
}

registerMobileMocks();
const cleanupDom = installDom();

try {
  const { usePushNotifications } = await import(
    "../../apps/mobile/src/features/push-notifications/use-push-notifications.ts"
  );

  const servers = [{ id: SERVER_ID, name: SERVER_NAME, state: "online" }];

  if (iosMode) {
    resetState(false);
    const iosCalls = [];
    const iosContainer = document.createElement("div");
    document.body.appendChild(iosContainer);
    const iosRoot = createRoot(iosContainer);
    const IosHarness = () => {
      usePushNotifications({
        servers,
        serversReady: true,
        foreground: true,
        post: async (serverId, path) => {
          iosCalls.push({ serverId, path });
          return {};
        },
        supportsPush: () => true,
        supportsThreads: () => false,
      });
      return null;
    };

    await act(async () => {
      iosRoot.render(React.createElement(IosHarness));
    });
    await flush();

    assert.equal(iosCalls.length, 0, "iOS must still wait for a device token when deviceToken is null.");

    await act(async () => {
      iosRoot.unmount();
    });
    iosContainer.remove();
  } else {
    resetState(true);
    const calls = [];
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    const Harness = () => {
      usePushNotifications({
        servers,
        serversReady: true,
        foreground: true,
        post: async (serverId, path, body) => {
          calls.push({ serverId, path, body });
          return {};
        },
        supportsPush: () => true,
        supportsThreads: () => false,
      });
      return null;
    };

    await act(async () => {
      root.render(React.createElement(Harness));
    });
    await flush();

    assert.equal(calls.length, 1, "Android must register with the host when deviceToken is null.");
    const first = calls[0];
    assert.ok(first);
    assert.equal(first.serverId, SERVER_ID);
    assert.equal(first.path, ANDROID_UNIFIED_PUSH_NOTIFICATIONS_ROUTES.register);

    const codec = ANDROID_UNIFIED_PUSH_NOTIFICATIONS_CODECS.get(ANDROID_UNIFIED_PUSH_NOTIFICATIONS_ROUTES.register);
    assert.ok(codec);
    const decoded = readAndroidUnifiedPushRegistration(codec.request(first.body));
    assert.ok(decoded, "The host codec and store reader accept the Android registration.");
    assert.equal(decoded.serverId, SERVER_ID);
    assert.equal(decoded.token, ENDPOINT);

    assert.equal(state.writtenKeys.length, 1, "Android must write server keys for SealedNotification.kt.");
    assert.equal(typeof state.writtenUnreadable, "string", "The app writes the unreadable-keys note beside the keys.");
    const writtenKey = state.writtenKeys[0];
    assert.ok(writtenKey);
    assert.equal(writtenKey.serverId, SERVER_ID);
    const hostSecret = decodeLiveActivityBytes(decoded.secret);
    assert.ok(hostSecret);
    const hostContent = {
      serverId: SERVER_ID,
      agentId: "agent-1",
      threadId: null,
      kind: "reply",
      title: "Agent A",
      body: "Build finished.",
    };
    const sealed = sealPushNotification(
      hostContent,
      pushNotificationKeys(hostSecret),
      new Uint8Array(LIVE_ACTIVITY_NONCE_BYTES).fill(3),
    );
    assert.deepEqual(
      openSealedNotification(sealed, writtenKey),
      hostContent,
      "The sealed notification from the host secret must open with the keys written on the phone.",
    );

    await act(async () => {
      state.endpointListener?.(NEXT_ENDPOINT);
    });
    await flush();

    assert.equal(calls.length, 2, "Android must re-register when the UnifiedPush endpoint changes.");
    assert.equal(calls[1]?.path, ANDROID_UNIFIED_PUSH_NOTIFICATIONS_ROUTES.register);
    const updated = readAndroidUnifiedPushRegistration(codec.request(calls[1]?.body));
    assert.ok(updated);
    assert.equal(updated.token, NEXT_ENDPOINT);

    await act(async () => {
      root.unmount();
    });
    container.remove();

    const iosRun = spawnSync(process.execPath, [import.meta.filename, "--ios"], { stdio: "inherit" });
    assert.equal(iosRun.status, 0, "iOS wait-for-token check must pass.");
    process.stdout.write("push-notification-mobile-e2e: passed\n");
  }
} finally {
  cleanupDom();
}
