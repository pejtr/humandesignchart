import { isMissingEditorialPage } from "./editorial-indexing";

const LOCALES = "cs|en|ru|uk|de|hu|fr|es|it";
const localized = new RegExp("^/(?:" + LOCALES + ")(?=/|$)");
const pages = new Set("calculate motion-preview human-design-kalkulacka human-design-test human-design-typy dashboard account compare transits iching celebrities encyclopedia ai-guide return-chart transit-calendar variables blog incarnation-cross andelska-cisla daily-transit social-scheduler composite role-compatibility admin/crm admin/ads crm-dashboard honorace pricing cenik reddit-human-design affiliate vsl chat-reading vsl-chat ugc-factory kids-hd portal payment/success payment/cancel newsletter/confirm login".split(" "));
const legacy = new Set("calculate motion-preview human-design-kalkulacka human-design-test human-design-typy dashboard account compare transits iching celebrities encyclopedia ai-guide return-chart transit-calendar variables blog incarnation-cross daily-transit honorace pricing cenik reddit-human-design payment/success payment/cancel composite crm-dashboard vsl chat-reading vsl-chat portal".split(" "));
const dynamic = /^(?:partner|refer|chart|types|blog|andelska-cisla)\/[^/]+$/;
const legacyDynamic = /^(?:refer|chart|types|blog)\/[^/]+$/;

/** Match the actual React application routes. Static assets are checked separately. */
export function isKnownAppPage(raw: string): boolean {
  const path = raw.length > 1 ? raw.replace(/\/$/, "") : raw;
  if (path === "/") return true;
  if (localized.test(path)) {
    const suffix = path.replace(localized, "").replace(/^\//, "");
    return !suffix || ((pages.has(suffix) || dynamic.test(suffix)) &&
      !isMissingEditorialPage(suffix.match(/^(?:types|blog|andelska-cisla)\//) &&
        !/^\/(?:cs|en)\//.test(path) ? "/cs/" + suffix : path));
  }
  const suffix = path.slice(1);
  if (/^(?:types|blog)\//.test(suffix) &&
      isMissingEditorialPage("/cs/" + suffix) && isMissingEditorialPage("/en/" + suffix)) return false;
  return suffix === "login" || suffix === "embed/calculator" ||
    /^shared\/[^/]+$/.test(suffix) || legacy.has(suffix) || legacyDynamic.test(suffix);
}

export function isPrivateAppPage(raw: string): boolean {
  return /^\/(?:login|account|dashboard|portal|admin|payment|crm-dashboard|social-scheduler|ugc-factory|vsl|chat-reading|vsl-chat|refer|chart|shared|embed|partner|newsletter)(?:\/|$)/
    .test(raw.replace(localized, ""));
}

/** Missing discovery/artifact URLs must not masquerade as downloadable HTML. */
export function expectsNonHtml(path: string): boolean {
  return path.startsWith("/.well-known/") ||
    /\.(?:json|xml|txt|js|mjs|css|map|ico|png|jpe?g|avif|webp|svg|woff2?|pdf)$/i.test(path);
}
