// 301 de las URLs podadas (fichas y ciudades fuera de fase 1) a su ciudad o estado. Mapa generado por web/scripts/preparar.mjs.
import MAP from './redirects.json';
export async function onRequest(ctx) {
  const u = new URL(ctx.request.url);
  if (u.hostname === 'www.passportofficefinder.com') { u.hostname = 'passportofficefinder.com'; return Response.redirect(u.toString(), 301); }
  let p = u.pathname; if (!p.endsWith('/')) p += '/';
  const to = MAP[p.toLowerCase()];
  if (to) return Response.redirect(u.origin + to, 301);
  return ctx.next();
}
