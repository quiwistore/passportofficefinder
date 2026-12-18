import { F, EST, AG, CIU } from "../lib/u.js";
import { GUIAS } from "../lib/guias.js";
export function GET() {
  const S = "https://passportofficefinder.com";
  const u = ["/", "/search/", "/passport-fee-calculator/", "/regional-passport-agencies/", "/about/", "/contact/", "/privacy/", "/terms/", "/cookies/"]
    .concat(GUIAS.map((g) => "/" + g.slug + "/"), EST.map((e) => "/" + e.slug + "/"), AG.map((a) => "/agency/" + a.slug + "/"), CIU.map((c) => "/" + c.st + "/" + c.slug + "/"), F.filter((f) => f.p1).map((f) => "/facility/" + f.slug + "/"));
  const x = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n" + u.map((p) => "<url><loc>" + S + p + "</loc><lastmod>2026-12-18</lastmod></url>").join("\n") + "\n</urlset>\n";
  return new Response(x, { headers: { "Content-Type": "application/xml" } });
}
