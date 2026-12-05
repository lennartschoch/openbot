import { describe, expect, it } from "vitest";
import {
  type AssistantIdleInput,
  resolveAssistantIdlePhase,
  shouldDismissAssistantAfterCall,
  shouldStartAssistantCall,
} from "./assistant-runner";

const READY_INPUT: AssistantIdleInput = {
  serversReady: true,
  voiceReady: true,
  hasAgent: true,
  accessKnown: true,
  online: true,
  viewOnly: false,
  phoneVoiceAvailable: true,
  replyVoiceReady: true,
};

describe("resolveAssistantIdlePhase", () => {
  it("keeps starting while servers or voice settings are not ready", () => {
    expect(resolveAssistantIdlePhase({ ...READY_INPUT, serversReady: false, hasAgent: false })).toBe("starting");
    expect(resolveAssistantIdlePhase({ ...READY_INPUT, voiceReady: false, hasAgent: false })).toBe("starting");
  });

  it("reports noAgent stably when ready with no chosen agent", () => {
    expect(resolveAssistantIdlePhase({ ...READY_INPUT, hasAgent: false, online: false })).toBe("noAgent");
  });

  it("reports offline while server is offline", () => {
    expect(resolveAssistantIdlePhase({ ...READY_INPUT, online: false })).toBe("offline");
  });

  it("waits on accessKnown before checking viewOnly", () => {
    expect(resolveAssistantIdlePhase({ ...READY_INPUT, accessKnown: false, viewOnly: true })).toBe("starting");
  });

  it("reports viewOnly and voiceUnavailable stably so periodic pushes do not overwrite them", () => {
    expect(resolveAssistantIdlePhase({ ...READY_INPUT, viewOnly: true })).toBe("viewOnly");
    expect(resolveAssistantIdlePhase({ ...READY_INPUT, phoneVoiceAvailable: false })).toBe("voiceUnavailable");
    expect(resolveAssistantIdlePhase({ ...READY_INPUT, replyVoiceReady: false })).toBe("voiceUnavailable");
  });

  it("returns starting when ready to launch a call", () => {
    expect(resolveAssistantIdlePhase(READY_INPUT)).toBe("starting");
  });
});

describe("shouldStartAssistantCall and shouldDismissAssistantAfterCall", () => {
  it("starts once when ready and never dismisses on the initial commit while request is active", () => {
    let callStarted = false;
    let activeRequestId: string | null = null;
    let dismissed = false;

    expect(shouldStartAssistantCall({ ...READY_INPUT, callStarted })).toBe(true);
    callStarted = true;
    activeRequestId = "call-1";

    if (shouldDismissAssistantAfterCall(callStarted, activeRequestId)) dismissed = true;
    expect(dismissed).toBe(false);
    expect(shouldStartAssistantCall({ ...READY_INPUT, callStarted })).toBe(false);

    activeRequestId = "call-2";
    if (shouldDismissAssistantAfterCall(callStarted, activeRequestId)) dismissed = true;
    expect(dismissed).toBe(false);

    activeRequestId = null;
    if (shouldDismissAssistantAfterCall(callStarted, activeRequestId)) dismissed = true;
    expect(dismissed).toBe(true);
  });

  it("never dismisses before a call starts", () => {
    expect(shouldDismissAssistantAfterCall(false, null)).toBe(false);
  });

  it("does not start when blocked by viewOnly, offline, or missing voice", () => {
    expect(shouldStartAssistantCall({ ...READY_INPUT, callStarted: false, viewOnly: true })).toBe(false);
    expect(shouldStartAssistantCall({ ...READY_INPUT, callStarted: false, online: false })).toBe(false);
    expect(shouldStartAssistantCall({ ...READY_INPUT, callStarted: false, phoneVoiceAvailable: false })).toBe(false);
    expect(shouldStartAssistantCall({ ...READY_INPUT, callStarted: false, replyVoiceReady: false })).toBe(false);
  });
});
