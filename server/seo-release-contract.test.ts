import { describe, expect, it } from "vitest";
import { expectsNonHtml, isKnownAppPage, isPrivateAppPage } from "../workers/app-route-indexing";
import { agentDiscoveryResponse } from "../workers/agent-discovery";
import { publicCanonicalAliasRedirect, withServerRenderedSeoMeta } from "../workers/social-meta";

describe("Cloudflare SEO route contract", () => {
  it.each(["/", "/cs"])("redirects Czech alias %s to the canonical homepage", (path) => {
    const response = publicCanonicalAliasRedirect(new Request("https://humandesignmapa.cz" + path + "?ref=safe-test"));
    expect(response?.status).toBe(301);
    expect(response?.headers.get("location")).toBe("/cs/?ref=safe-test");
  });
  it("keeps English homepage and private navigation independent", () => {
    const req = (url: string, method = "GET") => new Request(url, { method });
    expect(publicCanonicalAliasRedirect(req("https://humandesignchart.app/"))?.headers.get("location")).toBe("/en/");
    for (const path of ["/cs/", "/en/return-chart", "/cs/chart/new", "/cs/payment/success?ref=x", "/shared/x"]) {
      expect(publicCanonicalAliasRedirect(req("https://humandesignmapa.cz" + path))).toBeNull();
    }
    expect(publicCanonicalAliasRedirect(req("https://humandesignmapa.cz/", "POST"))).toBeNull();
  });
  it("does not mistake unknown pages and missing JSON resources for SPA pages", () => {
    for (const path of ["/not-a-page", "/cs/not-a-page", "/cs/blog/no-article", "/cs/types/no-type", "/404", "/.well-known/ard.json"]) {
      expect(isKnownAppPage(path)).toBe(false);
    }
    expect(expectsNonHtml("/.well-known/ard.json")).toBe(true);
    expect(expectsNonHtml("/build.json")).toBe(true);
    for (const path of ["/", "/cs/", "/en/calculate", "/cs/portal", "/cs/chart/new", "/cs/types/generator", "/de/return-chart", "/shared/sample"]) {
      expect(isKnownAppPage(path)).toBe(true);
    }
  });
  it.each(["/shared/sample", "/cs/chart/new", "/en/payment/success", "/cs/portal", "/cs/admin/ads"])("sets noindex/no-store/no-referrer on %s", async (path) => {
    expect(isPrivateAppPage(path)).toBe(true);
    const html = new Response('<html lang="cs"><head><!--SEO_META--></head><body><div id="root"></div></body></html>', {
      headers: { "content-type": "text/html" },
    });
    const output = await withServerRenderedSeoMeta(new URL("https://humandesignmapa.cz" + path), html);
    expect(output.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(output.headers.get("cache-control")).toBe("private, no-store");
    expect(output.headers.get("referrer-policy")).toBe("no-referrer");
    expect(await output.text()).not.toContain('data-initial-seo-content="public"');
  });
  it("links only to the canonical calculator in the Czech llms.txt", async () => {
    const result = agentDiscoveryResponse(new URL("https://humandesignmapa.cz/llms.txt"))!;
    const markdown = await result.text();
    expect(markdown).toMatch(/^# Human Design Mapa\n/);
    expect(markdown).toMatch(/\]\(https:\/\/humandesignmapa.cz\/cs\/human-design-kalkulacka\)/);
    expect(markdown).not.toContain("https://humandesignmapa.cz/cs/calculate");
  });
});
