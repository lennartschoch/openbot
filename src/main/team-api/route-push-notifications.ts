import { isString } from "@openbot/contracts/runtime-values";
import {
  PUSH_NOTIFICATION_THREADS_CAPABILITY,
  PUSH_NOTIFICATION_THREADS_ROUTES,
} from "@openbot/contracts/team-protocol/push-notification-threads-v1";
import {
  PUSH_NOTIFICATION_VOICE_CALL_CAPABILITY,
  PUSH_NOTIFICATION_VOICE_CALL_ROUTES,
} from "@openbot/contracts/team-protocol/push-notification-voice-call-v1";
import {
  ANDROID_PUSH_NOTIFICATIONS_CAPABILITY,
  ANDROID_PUSH_NOTIFICATIONS_ROUTES,
} from "@openbot/contracts/team-protocol/push-notifications-android-v1";
import {
  ANDROID_UNIFIED_PUSH_NOTIFICATIONS_CAPABILITY,
  ANDROID_UNIFIED_PUSH_NOTIFICATIONS_ROUTES,
} from "@openbot/contracts/team-protocol/push-notifications-android-v2";
import {
  PUSH_NOTIFICATIONS_CAPABILITY,
  PUSH_NOTIFICATIONS_ROUTES,
} from "@openbot/contracts/team-protocol/push-notifications-v1";
import { sourceText } from "@openbot/i18n/source";
import {
  type PushTarget,
  readAndroidPushRegistration,
  readAndroidUnifiedPushRegistration,
  readPushRegistration,
} from "../push-notification-store";
import type { PushNotificationService } from "../push-notifications";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readJson } from "./request-helpers";

export async function routePushNotifications(
  context: TeamApiRequestContext,
  notifications: PushNotificationService | undefined,
): Promise<RouteOutcome> {
  const { method, url, capabilities, request, json, member, sessionId, protocol } = context;
  if (method === "POST" && url.pathname === PUSH_NOTIFICATION_THREADS_ROUTES.set) {
    if (!notifications || !capabilities.has(PUSH_NOTIFICATION_THREADS_CAPABILITY)) {
      throw new HttpError(400, sourceText("error.team.pushNotificationsUnsupported"));
    }
    const choice = await readJson(request);
    notifications.setThreadReplies(sessionId, choice.replies === true);
    return json(200, {});
  }
  if (method === "POST" && url.pathname === PUSH_NOTIFICATION_VOICE_CALL_ROUTES.set) {
    if (!notifications || !capabilities.has(PUSH_NOTIFICATION_VOICE_CALL_CAPABILITY)) {
      throw new HttpError(400, sourceText("error.team.pushNotificationsUnsupported"));
    }
    const call = await readJson(request);
    const agentIds = Array.isArray(call.agentIds) ? call.agentIds.filter(isString) : [];
    const threadIds = Array.isArray(call.threadIds) ? call.threadIds.filter(isString) : [];
    notifications.setVoiceCall(sessionId, agentIds, threadIds);
    return json(200, {});
  }
  const route = pushRoute(url.pathname);
  if (method !== "POST" || !route) return "unmatched";
  if (!notifications || !capabilities.has(route.capability)) {
    throw new HttpError(400, sourceText("error.team.pushNotificationsUnsupported"));
  }
  const body = await readJson(request);
  if (route.remove) {
    notifications.remove(sessionId);
    return json(200, {});
  }
  const target = readTarget(route.android, body);
  if (!target) throw new HttpError(400, sourceText("error.team.pushNotificationsUnsupported"));
  notifications.register(sessionId, { memberId: member.id, protocol, capabilities }, target);
  return json(200, {});
}

function pushRoute(pathname: string): {
  capability: string;
  android: "fcm" | "unified" | false;
  remove: boolean;
} | null {
  switch (pathname) {
    case PUSH_NOTIFICATIONS_ROUTES.register:
    case PUSH_NOTIFICATIONS_ROUTES.remove:
      return {
        capability: PUSH_NOTIFICATIONS_CAPABILITY,
        android: false,
        remove: pathname === PUSH_NOTIFICATIONS_ROUTES.remove,
      };
    case ANDROID_PUSH_NOTIFICATIONS_ROUTES.register:
    case ANDROID_PUSH_NOTIFICATIONS_ROUTES.remove:
      return {
        capability: ANDROID_PUSH_NOTIFICATIONS_CAPABILITY,
        android: "fcm",
        remove: pathname === ANDROID_PUSH_NOTIFICATIONS_ROUTES.remove,
      };
    case ANDROID_UNIFIED_PUSH_NOTIFICATIONS_ROUTES.register:
    case ANDROID_UNIFIED_PUSH_NOTIFICATIONS_ROUTES.remove:
      return {
        capability: ANDROID_UNIFIED_PUSH_NOTIFICATIONS_CAPABILITY,
        android: "unified",
        remove: pathname === ANDROID_UNIFIED_PUSH_NOTIFICATIONS_ROUTES.remove,
      };
    default:
      return null;
  }
}

function readTarget(android: "fcm" | "unified" | false, body: unknown): PushTarget | null {
  if (android === "fcm") {
    const value = readAndroidPushRegistration(body);
    return value ? { platform: "android", value } : null;
  }
  if (android === "unified") {
    const value = readAndroidUnifiedPushRegistration(body);
    return value ? { platform: "android-unified", value } : null;
  }
  const value = readPushRegistration(body);
  return value ? { value } : null;
}
