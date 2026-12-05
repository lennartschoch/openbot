export type AssistantIdlePhase = "starting" | "offline" | "noAgent" | "viewOnly" | "voiceUnavailable";

export interface AssistantIdleInput {
  serversReady: boolean;
  voiceReady: boolean;
  hasAgent: boolean;
  accessKnown: boolean;
  online: boolean;
  viewOnly: boolean;
  phoneVoiceAvailable: boolean;
  replyVoiceReady: boolean;
}

export function resolveAssistantIdlePhase(input: AssistantIdleInput): AssistantIdlePhase {
  if (!input.serversReady || !input.voiceReady) return "starting";
  if (!input.hasAgent) return "noAgent";
  if (!input.online) return "offline";
  if (!input.accessKnown) return "starting";
  if (input.viewOnly) return "viewOnly";
  if (!input.phoneVoiceAvailable || !input.replyVoiceReady) return "voiceUnavailable";
  return "starting";
}

export function shouldStartAssistantCall(input: AssistantIdleInput & { callStarted: boolean }): boolean {
  if (input.callStarted) return false;
  return (
    input.serversReady &&
    input.voiceReady &&
    input.hasAgent &&
    input.accessKnown &&
    input.online &&
    !input.viewOnly &&
    input.phoneVoiceAvailable &&
    input.replyVoiceReady
  );
}

export function shouldDismissAssistantAfterCall(callStarted: boolean, activeRequestId: string | null): boolean {
  return callStarted && activeRequestId === null;
}
