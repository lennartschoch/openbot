import { describe, expect, it } from "vitest";
import { MobileConversationStore } from "./conversation-store";

describe("MobileConversationStore observation before first load", () => {
  it("reports an unloaded subscribed agent as observed so sync invalidation triggers a load", () => {
    const store = new MobileConversationStore((flush) => {
      const timer = setTimeout(flush, 0);
      return () => clearTimeout(timer);
    });

    expect(store.get("chief")).toBeUndefined();
    expect(store.isObserved("chief")).toBe(false);
    expect(store.invalidate("chief")).toBe(false);

    const unsubscribe = store.subscribe("chief", () => undefined);
    expect(store.get("chief")).toBeUndefined();
    expect(store.isObserved("chief")).toBe(true);
    expect(store.invalidate("chief")).toBe(true);

    unsubscribe();
    expect(store.isObserved("chief")).toBe(false);
    expect(store.invalidate("chief")).toBe(false);
    store.dispose();
  });
});
