import { itemTypeCountsAsUnread } from "@openbot/contracts/conversation-read";
import { agentHandoffEvent, agentHandoffItemType, type ConversationMessage } from "@openbot/contracts/ipc";
import { AGENT_HANDOFF_CAPABILITY } from "@openbot/contracts/team-protocol/agent-handoff-v1";
import { describe, expect, it } from "vitest";
import { markerExclusionsForCapabilities, markerSupported } from "../../main/team-api/request-helpers";
import { OPENBOT_TOOL_DEFINITIONS, switchAgentToolSchema } from "../openbot-tools";

function systemMessage(itemType: string): ConversationMessage {
  return {
    id: "msg-1",
    turnId: "turn-1",
    author: "system",
    source: "system",
    status: "completed",
    createdAt: "2026-12-05T13:00:00.000Z",
    text: "Switched to Cody.",
    itemType,
  };
}

describe("agent handoff contract and switch_agent schema", () => {
  it("encodes and decodes handoff markers cleanly", () => {
    const itemType = agentHandoffItemType("agent:cody", "msg/123");
    expect(agentHandoffEvent(systemMessage(itemType))).toEqual({
      targetAgentId: "agent:cody",
      deliveryMessageId: "msg/123",
    });
    expect(itemTypeCountsAsUnread(itemType)).toBe(false);
  });

  it("ignores non-system or malformed handoff markers", () => {
    const validType = agentHandoffItemType("agent-2", "msg-9");
    expect(agentHandoffEvent({ ...systemMessage(validType), author: "assistant" })).toBeNull();
    expect(agentHandoffEvent({ ...systemMessage(validType), status: "streaming" })).toBeNull();
    expect(agentHandoffEvent(systemMessage("agent-handoff:only-one-part"))).toBeNull();
    expect(agentHandoffEvent(systemMessage("agent-handoff:%E0%A4%A:msg-1"))).toBeNull();
  });

  it("gates handoff markers behind agent-handoff-v1 capability", () => {
    const itemType = agentHandoffItemType("agent-2", "msg-9");
    const withoutCap = new Set<string>();
    const withCap = new Set<string>([AGENT_HANDOFF_CAPABILITY]);
    expect(markerSupported(itemType, withoutCap)).toBe(false);
    expect(markerSupported(itemType, withCap)).toBe(true);
    expect(markerExclusionsForCapabilities(withoutCap).excludeAgentHandoffs).toBe(true);
    expect(markerExclusionsForCapabilities(withCap).excludeAgentHandoffs).toBe(false);
  });

  it("advertises switch_agent and validates its input", () => {
    const definition = OPENBOT_TOOL_DEFINITIONS.find((entry) => entry.name === "switch_agent");
    expect(definition).toBeDefined();
    expect(
      switchAgentToolSchema.parse({
        agentId: "agent-cody",
        briefing: "User wants to review the latest CI failure.",
      }),
    ).toEqual({
      agentId: "agent-cody",
      briefing: "User wants to review the latest CI failure.",
    });
    expect(() => switchAgentToolSchema.parse({ agentId: "", briefing: "hi" })).toThrow();
    expect(() => switchAgentToolSchema.parse({ agentId: "agent-cody", briefing: "   " })).toThrow();
  });
});
