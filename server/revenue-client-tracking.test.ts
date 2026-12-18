import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = (file: string) =>
  readFileSync(resolve(process.cwd(), "client/src/pages", file), "utf8");
const component = (file: string) =>
  readFileSync(resolve(process.cwd(), "client/src/components", file), "utf8");

describe("P0 purchase and lead tracking integrity", () => {
  it("records exactly one GA4 purchase event, using the standard lowercase name", () => {
    const payment = source("PaymentSuccess.tsx");
    const pixel = readFileSync(resolve(process.cwd(), "client/src/hooks/useMetaPixel.ts"), "utf8");
    expect(payment.match(/meta\.purchase\(/g)).toHaveLength(1);
    expect(payment).not.toMatch(/trackGA4Event\("purchase"/);
    expect(pixel).toContain('Purchase: "purchase"');
    expect(pixel).toContain('gaParams.transaction_id = gaParams.order_id');
    expect(payment).toContain('status === "PAID" && transactionId === refId');
    expect(payment).not.toMatch(/trackGA4Event\("Purchase"/);
    expect(payment).toContain("verifyPaymentQuery.data?.verified && refId");
    expect(payment).toContain("hd-purchase-tracked:");
  });

  it("does not attribute a free chart calculation as an account registration", () => {
    const calculator = source("ChartCalculator.tsx");
    expect(calculator).toContain('trackGA4Event("generate_chart_start", { locale })');
    expect(calculator).toContain('trackGA4Event("generate_chart_complete", { locale })');
    expect(calculator).not.toContain('measureOpenAIAdsEvent("registration_completed"');
  });

  it("tracks a checkout start only after checkout creation succeeds", () => {
    const onyx = component("OnyxPayExpress.tsx");
    // GA4 CheckoutStarted lives in OnyxPayExpress (after successful checkout creation)
    expect(onyx).toContain('trackGA4Event("CheckoutStarted"');
    // OpenAI Ads checkout_started lives in OnyxPayExpress
    expect(onyx).toContain('measureOpenAIAdsEvent("checkout_started"');
    // Order: checkout mutation -> trackGA4Event
    expect(onyx.indexOf('trackGA4Event("CheckoutStarted"')).toBeGreaterThan(
      onyx.indexOf("const checkout = trpc.subscription.createCheckout.useMutation(")
    );
  });
});
