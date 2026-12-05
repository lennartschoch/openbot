import type { ConversationMessage } from "./ipc-conversation-messages";

export const AGENT_HANDOFF_ITEM_TYPE_PREFIX = "agent-handoff:";

export interface AgentHandoffEvent {
  targetAgentId: string;
  deliveryMessageId: string;
}

export function agentHandoffItemType(targetAgentId: string, deliveryMessageId: string): string {
  return `${AGENT_HANDOFF_ITEM_TYPE_PREFIX}${encodeURIComponent(targetAgentId)}:${encodeURIComponent(deliveryMessageId)}`;
}

export function agentHandoffEvent(message: ConversationMessage): AgentHandoffEvent | null {
  if (message.author !== "system" || message.source !== "system" || message.status !== "completed") return null;
  if (!message.itemType?.startsWith(AGENT_HANDOFF_ITEM_TYPE_PREFIX)) return null;
  const payload = message.itemType.slice(AGENT_HANDOFF_ITEM_TYPE_PREFIX.length);
  const parts = payload.split(":");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  try {
    const targetAgentId = decodeURIComponent(parts[0]).trim();
    const deliveryMessageId = decodeURIComponent(parts[1]).trim();
    if (!targetAgentId || !deliveryMessageId) return null;
    return { targetAgentId, deliveryMessageId };
  } catch {
    return null;
  }
}
