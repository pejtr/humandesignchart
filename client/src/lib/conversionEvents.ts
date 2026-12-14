/**
 * Conversion Intelligence events for ONYX PAY EXPRESS.
 * Client-side facade for funnel measurement. Wraps the existing
 * HdlabAnalyticsEngine where available; degrades gracefully in dev.
 * Never sends birth data, chart data, or PII to analytics.
 */

export type ConversionEventName =
  | "map_generated"
  | "premium_preview_viewed"
  | "premium_cta_clicked"
  | "checkout_opened"
  | "checkout_started"
  | "payment_method_selected"
  | "payment_started"
  | "payment_failed"
  | "payment_confirmed"
  | "premium_unlocked"
  | "blueprint_downloaded"
  | "checkout_recovered";

export interface ConversionPayload {
  plan?: string;
  refId?: string;
  amountMinor?: number;
  currency?: string;
  reason?: string;
  method?: string;
  metadata?: Record<string, unknown>;
}

let isEnabled = true;

export function setConversionTracking(enabled: boolean) {
  isEnabled = enabled;
}

export function trackConversionEvent(
  eventName: ConversionEventName,
  payload?: ConversionPayload,
): void {
  if (!isEnabled) return;

  // Dev-only observability; never sent to third-party analytics.
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    console.log("[ONYX PAY] Conversion event:", eventName, payload);
  }

  // Persist to sessionStorage for cross-page recovery (e.g. after Comgate redirect).
  try {
    const key = "hd_onyx_conversion_events";
    const existing = sessionStorage.getItem(key);
    const arr: Array<{ name: string; payload?: ConversionPayload; ts: number }> = existing
      ? JSON.parse(existing)
      : [];
    arr.push({ name: eventName, payload, ts: Date.now() });
    // Keep last 50 events only.
    sessionStorage.setItem(key, JSON.stringify(arr.slice(-50)));
  } catch {
    // sessionStorage may be unavailable in private mode; ignore.
  }
}

export function getConversionEvents(): Array<{ name: string; payload?: ConversionPayload; ts: number }> {
  if (typeof window === "undefined") return [];
  try {
    const existing = sessionStorage.getItem("hd_onyx_conversion_events");
    return existing ? JSON.parse(existing) : [];
  } catch {
    return [];
  }
}
