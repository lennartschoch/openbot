import { avatarHeadColor } from "@openbot/brand/bloub-avatar";
import type { AvatarMood } from "@openbot/brand/bloub-avatar-motion";
import { canAdministerServer } from "@openbot/contracts/ipc";
import type { RemoteWorkspacePreferences } from "@openbot/team-client";
import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useColorScheme } from "react-native";
import { useAppLock } from "@/features/app-lock/model/app-lock";
import { appLockEnabled } from "@/features/app-lock/model/app-lock-storage";
import { useQueryScope } from "@/features/auth/context/mobile-session-context";
import { liveVoicePhase } from "@/features/chat/components/composer-voice";
import { useVoiceDictation, useVoiceDictationAvailable } from "@/features/chat/components/use-voice-dictation";
import { type VoicePalette, voiceAccent, voicePalette } from "@/features/chat/model/voice-palette";
import { readReply, replyVoiceReady } from "@/features/voice/model/reply-voice";
import { speechNative } from "@/features/voice/model/speech-native";
import { useSupertonicModel } from "@/features/voice/model/supertonic-model";
import { beginVoiceCall, closeVoiceCall, useVoiceCall } from "@/features/voice/model/voice-call";
import { useVoiceSettings } from "@/features/voice/model/voice-settings";
import { useMobileWorkspaceActions, useMobileWorkspaceSelector } from "@/features/workspace/context/workspace-store";
import { queryKeys } from "@/features/workspace/model/query-keys";
import { showsOnline } from "@/features/workspace/model/server-status";
import type { MobileAgent, MobileServer } from "@/features/workspace/model/workspace-types";
import { useText } from "@/shared/lib/text";
import {
  type AssistantCommand,
  androidAssistantSupported,
  clearAndroidAssistantPreview,
  connectedBluetoothAudioAddresses,
  dismissAndroidAssistant,
  saveAndroidAssistantPreview,
  setAndroidAssistantCommandHandler,
  updateAndroidAssistantState,
  useAndroidAssistantSession,
} from "./android-assistant-native";
import { assistantPicture, syncAssistantPictures } from "./model/assistant-pictures";
import {
  resolveAssistantIdlePhase,
  shouldDismissAssistantAfterCall,
  shouldStartAssistantCall,
} from "./model/assistant-runner";
import {
  evaluateAssistantAccess,
  loadAssistantSettings,
  MAX_PASSCODE_FAILURES,
  passcodeBlockedUntil,
  useAssistantSettings,
  verifyAssistantPasscode,
} from "./model/assistant-settings";

interface AndroidAssistantSyncProps {
  apiUrl: string;
  userId: string;
  servers: readonly MobileServer[];
  serversReady: boolean;
  agents: readonly MobileAgent[];
  preferences: Readonly<Record<string, RemoteWorkspacePreferences>>;
}

const DEFAULT_PALETTE_HEX = "#6960F1";
const LOCKED_DISMISS_MS = 3_500;
const PASSCODE_LISTEN_PAUSE_MS = 1_400;
const LEVEL_POLL_MS = 80;

function flattenPalette(palette: VoicePalette): number[] {
  return [...palette[0], ...palette[1], ...palette[2], ...palette[3]];
}

function rgbToHex(rgb: readonly [number, number, number]): string {
  const channel = (value: number) =>
    Math.round(Math.min(1, Math.max(0, value)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${channel(rgb[0])}${channel(rgb[1])}${channel(rgb[2])}`;
}

function accentHex(palette: VoicePalette): { fill: string; glyph: string } {
  const accent = voiceAccent(palette);
  return { fill: rgbToHex(palette[1]), glyph: accent.glyph };
}

function agentPalette(agent: MobileAgent | undefined, dark: boolean): VoicePalette {
  const color = agent
    ? avatarHeadColor(agent.avatarSeed, agent.avatarHue ?? null, agent.avatarColor ?? null)
    : DEFAULT_PALETTE_HEX;
  return voicePalette([color], dark);
}

function pickDefaultAgent(
  defaultTarget: { serverId: string; agentId: string } | null,
  servers: readonly MobileServer[],
  agents: readonly MobileAgent[],
  preferences: Readonly<Record<string, RemoteWorkspacePreferences>>,
): MobileAgent | null {
  if (defaultTarget) {
    const exact = agents.find(
      (agent) => agent.serverId === defaultTarget.serverId && agent.id === defaultTarget.agentId,
    );
    if (exact) return exact;
  }
  const serverIds = new Set(servers.map((server) => server.id));
  for (const agent of agents) {
    if (!serverIds.has(agent.serverId)) continue;
    const hidden = preferences[agent.serverId]?.hidden ?? [];
    if (!hidden.includes(agent.id)) return agent;
  }
  return agents[0] ?? null;
}

export function AndroidAssistantSync(props: AndroidAssistantSyncProps): ReactNode {
  if (!androidAssistantSupported) return null;
  return <AndroidAssistantBridge {...props} />;
}

export function SignedOutAssistantGuard(): ReactNode {
  const dark = useColorScheme() === "dark";
  const { t } = useText();
  const session = useAndroidAssistantSession();

  useEffect(() => {
    if (!androidAssistantSupported || !session.active || !session.sessionId) return;
    const palette = voicePalette([DEFAULT_PALETTE_HEX], dark);
    const accent = accentHex(palette);
    const message = t("mobile.car.signedOut.title");
    updateAndroidAssistantState({
      title: "OpenBot",
      caption: message,
      avatarUri: null,
      palette: flattenPalette(palette),
      accentFill: accent.fill,
      accentGlyph: accent.glyph,
      trailingMode: "none",
      trailingLabel: "",
      centerMode: "lock",
      centerLabel: message,
      centerPressable: false,
      closeLabel: t("mobile.chat.liveVoice.end"),
      level: 0,
      dark,
      locked: true,
    });
    const unsub = setAndroidAssistantCommandHandler((id, command) => {
      if (id === session.sessionId && command === "end") dismissAndroidAssistant();
    });
    const timer = setTimeout(() => dismissAndroidAssistant(), LOCKED_DISMISS_MS);
    return () => {
      clearTimeout(timer);
      unsub();
    };
  }, [session.active, session.sessionId, dark, t]);

  return null;
}

function AndroidAssistantBridge(props: AndroidAssistantSyncProps): ReactNode {
  const { apiUrl, userId, servers, agents, preferences } = props;
  const dark = useColorScheme() === "dark";
  const { t } = useText();
  const session = useAndroidAssistantSession();
  const settingsReady = useAssistantSettings((state) => state.ready);
  const defaultAgentTarget = useAssistantSettings((state) => state.defaultAgent);
  const appLockStatus = useAppLock((state) => state.status);
  const appLockConfig = useAppLock((state) => state.config);
  const appLocked = appLockStatus !== "ready" || appLockEnabled(appLockConfig);
  const activeCallTarget = useVoiceCall((state) => state.request?.target ?? null);

  useEffect(() => {
    void loadAssistantSettings(apiUrl, userId);
  }, [apiUrl, userId]);

  const chosenAgent = useMemo(
    () => pickDefaultAgent(defaultAgentTarget, servers, agents, preferences),
    [defaultAgentTarget, servers, agents, preferences],
  );

  const activeCallAgent = useMemo(() => {
    if (activeCallTarget?.kind !== "agent") return null;
    return (
      agents.find((agent) => agent.serverId === activeCallTarget.serverId && agent.id === activeCallTarget.id) ?? null
    );
  }, [activeCallTarget, agents]);

  const pictureTargets = useMemo(() => {
    const seen = new Set<string>();
    const list: MobileAgent[] = [];
    for (const candidate of [chosenAgent, activeCallAgent]) {
      if (!candidate) continue;
      const key = `${candidate.serverId}\n${candidate.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(candidate);
    }
    return list;
  }, [chosenAgent, activeCallAgent]);

  const pictureSignature = pictureTargets
    .map(
      (agent) =>
        `${agent.serverId}:${agent.id}:${agent.avatarSeed}:${agent.avatarHue ?? ""}:${agent.avatarColor ?? ""}`,
    )
    .join("|");

  const [, setPictureRevision] = useState(0);

  useEffect(() => {
    if (!pictureSignature) return;
    let active = true;
    void syncAssistantPictures(pictureTargets).then(() => {
      if (active) setPictureRevision((value) => value + 1);
    });
    return () => {
      active = false;
    };
  }, [pictureSignature, pictureTargets]);

  useEffect(() => {
    if (!settingsReady || appLockStatus !== "ready") return;
    if (appLocked) {
      clearAndroidAssistantPreview();
      return;
    }
    const palette = agentPalette(chosenAgent ?? undefined, dark);
    const accent = accentHex(palette);
    saveAndroidAssistantPreview({
      title: chosenAgent?.name ?? "OpenBot",
      caption: t("mobile.chat.liveVoice.phase.starting"),
      avatarUri: assistantPicture(chosenAgent ?? undefined, "idle"),
      palette: flattenPalette(palette),
      accentFill: accent.fill,
      accentGlyph: accent.glyph,
      trailingMode: "none",
      trailingLabel: "",
      centerMode: "spinner",
      centerLabel: t("mobile.chat.liveVoice.phase.starting"),
      centerPressable: false,
      closeLabel: t("mobile.chat.liveVoice.end"),
      level: 0,
      dark,
      locked: false,
    });
  }, [settingsReady, appLockStatus, appLocked, chosenAgent, dark, t]);

  if (!session.active || !session.sessionId) return null;
  return (
    <ActiveAssistantSession
      key={session.sessionId}
      sessionId={session.sessionId}
      deviceLocked={session.deviceLocked}
      apiUrl={apiUrl}
      userId={userId}
      servers={servers}
      serversReady={props.serversReady}
      agents={agents}
      preferences={preferences}
      chosenAgent={chosenAgent}
      dark={dark}
    />
  );
}

type GateStage = "checking" | "allowed" | "passcode" | "blocked";

function ActiveAssistantSession({
  sessionId,
  deviceLocked,
  apiUrl,
  userId,
  servers,
  serversReady,
  agents,
  preferences,
  chosenAgent,
  dark,
}: {
  sessionId: string;
  deviceLocked: boolean;
  apiUrl: string;
  userId: string;
  servers: readonly MobileServer[];
  serversReady: boolean;
  agents: readonly MobileAgent[];
  preferences: Readonly<Record<string, RemoteWorkspacePreferences>>;
  chosenAgent: MobileAgent | null;
  dark: boolean;
}): ReactNode {
  const { t } = useText();
  const appLockStatus = useAppLock((state) => state.status);
  const appLockConfig = useAppLock((state) => state.config);
  const appLockLocked = useAppLock((state) => state.locked);
  const settingsReady = useAssistantSettings((state) => state.ready);
  const trustedDevices = useAssistantSettings((state) => state.trustedBluetoothDevices);
  const requirePasscodeOnTrustedDevice = useAssistantSettings((state) => state.requirePasscodeOnTrustedDevice);
  const hasPasscode = useAssistantSettings((state) => state.hasPasscode);
  const passcodeAttempts = useAssistantSettings((state) => state.attempts);
  const voiceSettingsReady = useVoiceSettings((state) => state.ready);
  const supertonicKnown = useSupertonicModel((state) => state.phase !== "unknown");
  const dictationAvailable = useVoiceDictationAvailable();

  const [gateStage, setGateStage] = useState<GateStage>("checking");
  const [statusMessage, setStatusMessage] = useState<string>(() => t("mobile.chat.liveVoice.phase.starting"));
  const ownedCallId = useRef<string | null>(null);
  const callStarted = useRef(false);

  useEffect(() => {
    if (gateStage !== "checking") return;
    if (!settingsReady || appLockStatus !== "ready") return;
    const appLockActive = appLockEnabled(appLockConfig) && appLockLocked;
    const lockedOut =
      passcodeAttempts.failures >= MAX_PASSCODE_FAILURES || passcodeBlockedUntil(passcodeAttempts) !== null;
    const decision = evaluateAssistantAccess({
      appLockActive,
      deviceLocked,
      trustedAddresses: trustedDevices.map((device) => device.address),
      connectedAddresses: connectedBluetoothAudioAddresses(),
      hasPasscode,
      requirePasscodeOnTrustedDevice,
      passcodeLockedOut: lockedOut,
    });
    if (decision.status === "allowed") {
      setGateStage("allowed");
    } else if (decision.status === "needs-passcode") {
      setStatusMessage(t("mobile.assistant.passcode.say"));
      setGateStage("passcode");
    } else {
      setStatusMessage(
        decision.reason === "passcode-locked-out"
          ? t("mobile.assistant.passcode.lockedOut")
          : t("mobile.assistant.locked.unlockFirst"),
      );
      setGateStage("blocked");
    }
  }, [
    gateStage,
    settingsReady,
    appLockStatus,
    appLockConfig,
    appLockLocked,
    deviceLocked,
    trustedDevices,
    hasPasscode,
    requirePasscodeOnTrustedDevice,
    passcodeAttempts,
    t,
  ]);

  useEffect(() => {
    if (gateStage !== "blocked") return;
    const palette = voicePalette([DEFAULT_PALETTE_HEX], dark);
    const accent = accentHex(palette);
    updateAndroidAssistantState({
      title: "OpenBot",
      caption: statusMessage,
      avatarUri: null,
      palette: flattenPalette(palette),
      accentFill: accent.fill,
      accentGlyph: accent.glyph,
      trailingMode: "none",
      trailingLabel: "",
      centerMode: "lock",
      centerLabel: statusMessage,
      centerPressable: false,
      closeLabel: t("mobile.chat.liveVoice.end"),
      level: 0,
      dark,
      locked: true,
    });
    let reading: { stop: () => void } | null = null;
    if (replyVoiceReady()) {
      reading = readReply(statusMessage, {
        onPart: () => undefined,
        onDone: () => undefined,
        onError: () => undefined,
      });
    }
    const timer = setTimeout(() => {
      dismissAndroidAssistant();
    }, LOCKED_DISMISS_MS);
    return () => {
      clearTimeout(timer);
      reading?.stop();
    };
  }, [gateStage, statusMessage, dark, t]);

  useEffect(
    () => () => {
      const request = useVoiceCall.getState().request;
      if (ownedCallId.current && request) {
        const live = useVoiceCall.getState().live;
        if (live?.open && !live.exit) live.end();
        else closeVoiceCall(request.id);
      }
      ownedCallId.current = null;
    },
    [],
  );

  if (gateStage === "passcode") {
    return (
      <PasscodeGate
        sessionId={sessionId}
        apiUrl={apiUrl}
        userId={userId}
        dark={dark}
        onUnlocked={() => setGateStage("allowed")}
        onBlocked={(reason) => {
          setStatusMessage(reason);
          setGateStage("blocked");
        }}
      />
    );
  }

  if (gateStage !== "allowed") return null;

  return (
    <AssistantVoiceRunner
      sessionId={sessionId}
      servers={servers}
      serversReady={serversReady}
      agents={agents}
      preferences={preferences}
      chosenAgent={chosenAgent}
      voiceReady={voiceSettingsReady && supertonicKnown}
      phoneVoiceAvailable={Boolean(speechNative) && dictationAvailable}
      ownedCallId={ownedCallId}
      callStarted={callStarted}
      dark={dark}
    />
  );
}

function PasscodeGate({
  sessionId,
  apiUrl,
  userId,
  dark,
  onUnlocked,
  onBlocked,
}: {
  sessionId: string;
  apiUrl: string;
  userId: string;
  dark: boolean;
  onUnlocked: () => void;
  onBlocked: (reason: string) => void;
}): null {
  const { t } = useText();
  const [caption, setCaption] = useState(() => t("mobile.assistant.passcode.say"));
  const [verifying, setVerifying] = useState(false);
  const [attemptEpoch, setAttemptEpoch] = useState(0);
  const heardRef = useRef("");
  const pauseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedListening = useRef(false);
  const cancelDictationRef = useRef<() => void>(() => undefined);

  const submitPasscode = useCallback(
    async (spoken: string) => {
      if (verifying) return;
      setVerifying(true);
      setCaption(t("mobile.assistant.passcode.checking"));
      const result = await verifyAssistantPasscode(apiUrl, userId, spoken);
      heardRef.current = "";
      if (result === "matched") {
        cancelDictationRef.current();
        onUnlocked();
        return;
      }
      if (result === "tooManyAttempts" || result === "blocked") {
        cancelDictationRef.current();
        onBlocked(t("mobile.assistant.passcode.lockedOut"));
        return;
      }
      setVerifying(false);
      setCaption(t("mobile.assistant.passcode.wrong"));
      if (replyVoiceReady()) {
        readReply(t("mobile.assistant.passcode.wrong"), {
          onPart: () => undefined,
          onDone: () => {
            startedListening.current = false;
            setAttemptEpoch((value) => value + 1);
          },
          onError: () => {
            startedListening.current = false;
            setAttemptEpoch((value) => value + 1);
          },
        });
      } else {
        startedListening.current = false;
        setAttemptEpoch((value) => value + 1);
      }
    },
    [verifying, apiUrl, userId, onUnlocked, onBlocked, t],
  );

  const dictation = useVoiceDictation({
    enabled: !verifying,
    onDraft: (draft) => {
      heardRef.current = draft;
      if (pauseTimer.current) clearTimeout(pauseTimer.current);
      if (!draft.trim()) return;
      pauseTimer.current = setTimeout(() => {
        pauseTimer.current = null;
        void dictation.finish().then(() => {
          const phrase = heardRef.current.trim();
          if (phrase) void submitPasscode(phrase);
        });
      }, PASSCODE_LISTEN_PAUSE_MS);
    },
    endsOnPause: true,
    background: true,
  });

  const { available: dictationAvailable, start: startDictation, cancel: cancelDictation } = dictation;
  cancelDictationRef.current = cancelDictation;

  useEffect(() => {
    let reading: { stop: () => void } | null = null;
    const beginListening = () => {
      if (startedListening.current || !dictationAvailable) return;
      startedListening.current = true;
      startDictation("");
    };
    if (attemptEpoch === 0 && replyVoiceReady()) {
      reading = readReply(t("mobile.assistant.passcode.say"), {
        onPart: () => undefined,
        onDone: beginListening,
        onError: beginListening,
      });
    } else {
      beginListening();
    }
    return () => {
      reading?.stop();
      if (pauseTimer.current) clearTimeout(pauseTimer.current);
      cancelDictation();
    };
  }, [attemptEpoch, dictationAvailable, startDictation, cancelDictation, t]);

  useEffect(() => {
    const palette = voicePalette([DEFAULT_PALETTE_HEX], dark);
    const accent = accentHex(palette);
    updateAndroidAssistantState({
      title: "OpenBot",
      caption,
      avatarUri: null,
      palette: flattenPalette(palette),
      accentFill: accent.fill,
      accentGlyph: accent.glyph,
      trailingMode: "none",
      trailingLabel: "",
      centerMode: verifying ? "spinner" : dictation.phase === "listening" ? "mic" : "lock",
      centerLabel: caption,
      centerPressable: false,
      closeLabel: t("mobile.chat.liveVoice.end"),
      level: dictation.phase === "listening" ? 0.35 : 0,
      dark,
      locked: true,
    });
  }, [caption, verifying, dictation.phase, dark, t]);

  useEffect(
    () =>
      setAndroidAssistantCommandHandler((id, command) => {
        if (id !== sessionId) return;
        if (command === "end") {
          dictation.cancel();
          dismissAndroidAssistant();
        }
      }),
    [sessionId, dictation],
  );

  return null;
}

function AssistantVoiceRunner({
  sessionId,
  servers,
  serversReady,
  agents,
  chosenAgent,
  voiceReady,
  phoneVoiceAvailable,
  ownedCallId,
  callStarted,
  dark,
}: {
  sessionId: string;
  servers: readonly MobileServer[];
  serversReady: boolean;
  agents: readonly MobileAgent[];
  preferences: Readonly<Record<string, RemoteWorkspacePreferences>>;
  chosenAgent: MobileAgent | null;
  voiceReady: boolean;
  phoneVoiceAvailable: boolean;
  ownedCallId: { current: string | null };
  callStarted: { current: boolean };
  dark: boolean;
}): null {
  const { t } = useText();
  const queryScope = useQueryScope();
  const voice = useVoiceCall();
  const targetServerId = chosenAgent?.serverId ?? "";
  const limited = useMobileWorkspaceSelector((workspace) =>
    targetServerId ? workspace.hasAgentAccessLimits(targetServerId) : false,
  );
  const { loadServerRoles } = useMobileWorkspaceActions();
  const server = servers.find((item) => item.id === targetServerId);
  const rolesQuery = useQuery({
    queryKey: queryKeys.serverRoles(queryScope, targetServerId),
    enabled: Boolean(targetServerId) && limited,
    gcTime: Number.POSITIVE_INFINITY,
    queryFn: () => loadServerRoles(targetServerId),
  });
  const accessLevel = chosenAgent
    ? canAdministerServer(server?.role)
      ? "manage"
      : (rolesQuery.data?.mine?.[chosenAgent.id] ?? null)
    : null;
  const accessKnown = !chosenAgent || !limited || accessLevel !== null;
  const viewOnly = accessLevel === "view";
  const online = showsOnline(server);

  useEffect(
    () =>
      useVoiceCall.subscribe((state) => {
        const activeRequestId = state.request?.id ?? null;
        if (shouldDismissAssistantAfterCall(callStarted.current, activeRequestId)) {
          ownedCallId.current = null;
          dismissAndroidAssistant();
        } else if (activeRequestId) {
          ownedCallId.current = activeRequestId;
        }
      }),
    [callStarted, ownedCallId],
  );

  useEffect(() => {
    if (
      !chosenAgent ||
      !shouldStartAssistantCall({
        callStarted: callStarted.current,
        serversReady,
        voiceReady,
        hasAgent: true,
        accessKnown,
        online,
        viewOnly,
        phoneVoiceAvailable,
        replyVoiceReady: replyVoiceReady(),
      })
    ) {
      return;
    }
    callStarted.current = true;
    beginVoiceCall({ kind: "agent", serverId: chosenAgent.serverId, id: chosenAgent.id }, "phone");
    ownedCallId.current = useVoiceCall.getState().request?.id ?? null;
  }, [
    serversReady,
    voiceReady,
    chosenAgent,
    accessKnown,
    online,
    viewOnly,
    phoneVoiceAvailable,
    callStarted,
    ownedCallId,
  ]);

  const activeAgent = useMemo(() => {
    if (voice.request?.target.kind === "agent") {
      return (
        agents.find(
          (agent) => agent.serverId === voice.request?.target.serverId && agent.id === voice.request?.target.id,
        ) ?? chosenAgent
      );
    }
    return chosenAgent;
  }, [voice.request, agents, chosenAgent]);

  const mood: AvatarMood =
    voice.live?.phase === "thinking" || voice.live?.phase === "sending"
      ? "working"
      : voice.live?.phase === "speaking"
        ? "responded"
        : voice.live?.phase === "offline"
          ? "failed"
          : voice.live?.phase === "starting"
            ? "connecting"
            : "idle";

  const pushState = useCallback(() => {
    const live = useVoiceCall.getState().live;
    const display = useVoiceCall.getState().display;
    const palette = agentPalette(activeAgent ?? undefined, dark);
    const accent = accentHex(palette);
    const title = display?.name || activeAgent?.name || "OpenBot";
    const avatarUri =
      assistantPicture(activeAgent ?? undefined, mood) ?? assistantPicture(activeAgent ?? undefined, "idle");

    if (!live) {
      const idlePhase = resolveAssistantIdlePhase({
        serversReady,
        voiceReady,
        hasAgent: Boolean(chosenAgent),
        accessKnown,
        online,
        viewOnly,
        phoneVoiceAvailable,
        replyVoiceReady: replyVoiceReady(),
      });
      if (idlePhase === "noAgent") {
        const emptyPalette = voicePalette([DEFAULT_PALETTE_HEX], dark);
        const emptyAccent = accentHex(emptyPalette);
        updateAndroidAssistantState({
          title: "OpenBot",
          caption: t("mobile.assistant.noAgent"),
          avatarUri: null,
          palette: flattenPalette(emptyPalette),
          accentFill: emptyAccent.fill,
          accentGlyph: emptyAccent.glyph,
          trailingMode: "none",
          trailingLabel: "",
          centerMode: "micOff",
          centerLabel: t("mobile.assistant.noAgent"),
          centerPressable: false,
          closeLabel: t("mobile.chat.liveVoice.end"),
          level: 0,
          dark,
          locked: false,
        });
        return;
      }
      if (idlePhase === "viewOnly" || idlePhase === "voiceUnavailable") {
        const message =
          idlePhase === "viewOnly" ? t("mobile.assistant.viewOnly") : t("mobile.assistant.voiceUnavailable");
        updateAndroidAssistantState({
          title,
          caption: message,
          avatarUri:
            assistantPicture(activeAgent ?? undefined, "failed") ?? assistantPicture(activeAgent ?? undefined, "idle"),
          palette: flattenPalette(palette),
          accentFill: accent.fill,
          accentGlyph: accent.glyph,
          trailingMode: "none",
          trailingLabel: "",
          centerMode: "micOff",
          centerLabel: message,
          centerPressable: false,
          closeLabel: t("mobile.chat.liveVoice.end"),
          level: 0,
          dark,
          locked: false,
        });
        return;
      }
      const statusText =
        idlePhase === "offline" ? t("mobile.chat.liveVoice.offline") : t("mobile.chat.liveVoice.phase.starting");
      updateAndroidAssistantState({
        title,
        caption: statusText,
        avatarUri,
        palette: flattenPalette(palette),
        accentFill: accent.fill,
        accentGlyph: accent.glyph,
        trailingMode: "none",
        trailingLabel: "",
        centerMode: "spinner",
        centerLabel: statusText,
        centerPressable: false,
        closeLabel: t("mobile.chat.liveVoice.end"),
        level: 0,
        dark,
        locked: false,
      });
      return;
    }

    const phaseText = liveVoicePhase(live, t);
    const caption = live.error ?? (live.caption.trim() || phaseText);
    const busy = live.phase === "starting" || live.phase === "sending" || live.phase === "thinking";
    const canSend =
      live.phase === "listening" &&
      !live.muted &&
      (live.spoke || Boolean(live.caption.trim())) &&
      Boolean(live.sendNow);
    const canStop = live.phase === "thinking" || live.phase === "speaking";
    const trailingMode: "none" | "send" | "stop" = canSend ? "send" : canStop ? "stop" : "none";
    const trailingLabel = canSend
      ? t("mobile.chat.composer.send")
      : canStop
        ? t("mobile.chat.liveVoice.interrupt")
        : "";
    const centerMode: "mic" | "micOff" | "spinner" = busy ? "spinner" : live.muted ? "micOff" : "mic";
    const centerLabel = busy
      ? phaseText
      : live.muted
        ? t("mobile.chat.liveVoice.unmute")
        : t("mobile.chat.liveVoice.mute");

    updateAndroidAssistantState({
      title,
      caption,
      avatarUri,
      palette: flattenPalette(palette),
      accentFill: accent.fill,
      accentGlyph: accent.glyph,
      trailingMode,
      trailingLabel,
      centerMode,
      centerLabel,
      centerPressable: !busy,
      closeLabel: t("mobile.chat.liveVoice.end"),
      level: live.level.get(),
      dark,
      locked: false,
    });
  }, [
    activeAgent,
    chosenAgent,
    serversReady,
    voiceReady,
    accessKnown,
    online,
    viewOnly,
    phoneVoiceAvailable,
    mood,
    dark,
    t,
  ]);

  useEffect(() => {
    pushState();
    const timer = setInterval(pushState, LEVEL_POLL_MS);
    return () => clearInterval(timer);
  }, [pushState]);

  useEffect(
    () =>
      setAndroidAssistantCommandHandler((id, command: AssistantCommand) => {
        if (id !== sessionId) return;
        const live = useVoiceCall.getState().live;
        if (command === "toggleMute") live?.toggleMute();
        else if (command === "sendNow") live?.sendNow?.();
        else if (command === "interrupt") live?.interrupt();
        else if (command === "end") {
          const request = useVoiceCall.getState().request;
          if (live?.open && !live.exit) live.end();
          else if (request) closeVoiceCall(request.id);
          ownedCallId.current = null;
          dismissAndroidAssistant();
        }
      }),
    [sessionId, ownedCallId],
  );

  return null;
}
