import type { ConversationMessage } from "@openbot/contracts/ipc";
import { describe, expect, it } from "vitest";
import { liveReplyTurn } from "./live-conversation";

function message(
  overrides: Partial<ConversationMessage> & Pick<ConversationMessage, "id" | "author">,
): ConversationMessage {
  return {
    source: overrides.author,
    text: "hello",
    createdAt: "2026-12-05T00:00:00.000Z",
    status: "completed",
    ...overrides,
  };
}

describe("liveReplyTurn", () => {
  it("matches queue deliveries by delivery id as well as mailbox messageId", () => {
    expect(liveReplyTurn([], [{ id: "delivery-1", messageId: "mailbox-1", turnId: "turn-1" }], "delivery-1")).toBe(
      "turn-1",
    );

    expect(liveReplyTurn([], [{ id: "delivery-1", messageId: "mailbox-1", turnId: "turn-1" }], "mailbox-1")).toBe(
      "turn-1",
    );
  });

  it("reads the turn id from the user message or following assistant message", () => {
    expect(liveReplyTurn([message({ id: "delivery-2", author: "user", turnId: "turn-2" })], [], "delivery-2")).toBe(
      "turn-2",
    );

    expect(
      liveReplyTurn(
        [
          message({ id: "delivery-3", author: "user" }),
          message({ id: "reply-3", author: "assistant", turnId: "turn-3" }),
        ],
        [],
        "delivery-3",
      ),
    ).toBe("turn-3");
  });

  it("returns null when neither conversation nor deliveries contain the message", () => {
    expect(liveReplyTurn([], [], "missing")).toBeNull();
  });
});
