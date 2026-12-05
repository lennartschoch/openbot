import { describe, expect, it, vi } from "vitest";
import { OutboxStore } from "./outbox-store";

describe("OutboxStore.resolvedMessageId", () => {
  it("keeps the delivered messageId after settle removes the outbox entry", async () => {
    let seq = 0;
    const store = new OutboxStore({
      storage: null,
      deliver: async (_message, delivery) => {
        await delivery.beforeStore(true);
        return { messageId: "delivery-42" };
      },
      describeError: () => "failed",
      randomId: () => `client-${++seq}`,
    });

    await store.load();
    store.setOnline(new Set(["server-1"]));
    const queued = store.add(
      { kind: "agent", serverId: "server-1", agentId: "chief" },
      { text: "hello", replyToMessageId: null, files: [] },
    );

    await vi.waitFor(() => {
      expect(store.resolvedMessageId(queued.clientMessageId)).toBe("delivery-42");
    });

    store.settle([queued.clientMessageId]);
    expect(store.snapshot().messages).toHaveLength(0);
    expect(store.resolvedMessageId(queued.clientMessageId)).toBe("delivery-42");
  });
});
