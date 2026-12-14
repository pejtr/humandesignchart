import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const onyx = readFileSync(resolve(process.cwd(), "client/src/components/OnyxPayExpress.tsx"), "utf8");

describe("Onyx Pay Express checkout handoff", () => {
  it("redirects only after storing the reference and recovery token", () => {
    const mutationStart = onyx.indexOf("const checkout = trpc.subscription.createCheckout.useMutation(");
    const nextMutation = onyx.indexOf("const handlePay", mutationStart);
    const checkoutHook = onyx.slice(mutationStart, nextMutation);
    // onSuccess IS expected inside useMutation config (not in a second mutate argument)
    expect(checkoutHook).toContain("onSuccess:");
    const pending = onyx.indexOf('"hd_onyx_pending_checkout"');
    const redirect = onyx.indexOf("window.location.assign(data.url)");
    expect(mutationStart).toBeGreaterThan(-1);
    expect(pending).toBeGreaterThan(mutationStart);
    expect(redirect).toBeGreaterThan(pending);
  });
});
