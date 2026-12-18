// node web/scripts/iconos.mjs -> public/i.svg (sprite), favicon.svg/ico/48/96/180/512, og.png, site.webmanifest
import fs from 'node:fs';
const require = (await import('node:module')).createRequire('/Users/quiwistore/Documents/Proyectos/herramientas-investigacion/');
const puppeteer = require('puppeteer-core');
const P = new URL('../public/', import.meta.url).pathname;
const S = {
  logo: '<symbol id="logo" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0b5d4b"/><rect x="9" y="6.5" width="14" height="19" rx="2.5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="16" cy="14" r="3.6" fill="none" stroke="#f2b64a" stroke-width="2"/><path d="M12.5 21h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/></symbol>',
  pin: '<symbol id="pin" viewBox="0 0 24 24"><path d="M12 21s-7-6.3-7-11.5a7 7 0 0 1 14 0C19 14.7 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></symbol>',
  phone: '<symbol id="phone" viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/></symbol>',
  clock: '<symbol id="clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>',
  cal: '<symbol id="cal" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></symbol>',
  cam: '<symbol id="cam" viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></symbol>',
  globe: '<symbol id="globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></symbol>',
  arrow: '<symbol id="arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>',
  search: '<symbol id="search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></symbol>',
  bolt: '<symbol id="bolt" viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></symbol>',
  doc: '<symbol id="doc" viewBox="0 0 24 24"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></symbol>',
  calc: '<symbol id="calc" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h2M16 15v3"/></symbol>',
  menu: '<symbol id="menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>',
  info: '<symbol id="info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h0"/></symbol>',
  nav: '<symbol id="nav" viewBox="0 0 24 24"><path d="M3 11l18-8-8 18-2-8z"/></symbol>',
  bldg: '<symbol id="bldg" viewBox="0 0 24 24"><path d="M4 21V9l8-5 8 5v12M9 21v-6h6v6M3 21h18"/></symbol>',
};
fs.writeFileSync(P + 'i.svg', `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${Object.values(S).join('')}</svg>\n`);
const fav = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0b5d4b"/><rect x="9" y="6.5" width="14" height="19" rx="2.5" fill="none" stroke="#fff" stroke-width="2"/><circle cx="16" cy="14" r="3.6" fill="none" stroke="#f2b64a" stroke-width="2"/><path d="M12.5 21h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
fs.writeFileSync(P + 'favicon.svg', fav + '\n');
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const pg = await b.newPage();
const png = {};
for (const n of [48, 96, 180, 512]) {
  await pg.setViewport({ width: n, height: n });
  await pg.setContent(`<html><body style="margin:0;background:transparent">${fav.replace('<svg ', `<svg width="${n}" height="${n}" `)}</body></html>`);
  png[n] = await pg.screenshot({ omitBackground: true, type: 'png' });
}
fs.writeFileSync(P + 'favicon-48.png', png[48]); fs.writeFileSync(P + 'favicon-96.png', png[96]);
fs.writeFileSync(P + 'apple-touch-icon.png', png[180]); fs.writeFileSync(P + 'icon-512.png', png[512]);
const d = Buffer.from(png[48]);
const hdr = Buffer.alloc(22); hdr.writeUInt16LE(0, 0); hdr.writeUInt16LE(1, 2); hdr.writeUInt16LE(1, 4); hdr.writeUInt8(48, 6); hdr.writeUInt8(48, 7); hdr.writeUInt16LE(1, 10); hdr.writeUInt16LE(32, 12); hdr.writeUInt32LE(d.length, 14); hdr.writeUInt32LE(22, 18);
fs.writeFileSync(P + 'favicon.ico', Buffer.concat([hdr, d]));
await pg.setViewport({ width: 1200, height: 630 });
await pg.setContent(`<html><body style="margin:0;width:1200px;height:630px;background:#fbfaf6;font-family:Helvetica,Arial,sans-serif;display:flex;align-items:center"><div style="padding:0 90px"><div style="display:flex;align-items:center;gap:18px;margin-bottom:34px">${fav.replace('<svg ', '<svg width="84" height="84" ')}<span style="font-size:38px;font-weight:700;color:#14201d">Passport<b style="color:#0b5d4b">Office</b>Finder</span></div><div style="font-size:64px;font-weight:800;color:#14201d;line-height:1.08;letter-spacing:-1px">Where to apply for a<br>U.S. passport near you</div><div style="font-size:30px;color:#55645f;margin-top:26px">Acceptance facilities by ZIP · form and fee calculator · urgent travel</div><div style="margin-top:34px;display:inline-block;background:#f3efe4;color:#4a4334;font-size:24px;padding:10px 18px;border-radius:12px">Independent guide · not the U.S. Department of State</div></div></body></html>`);
fs.writeFileSync(P + 'og.png', await pg.screenshot({ type: 'png' }));
await b.close();
fs.writeFileSync(P + 'site.webmanifest', JSON.stringify({ name: 'Passport Office Finder', short_name: 'PassportFinder', icons: [{ src: '/favicon-96.png', sizes: '96x96', type: 'image/png' }, { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }], theme_color: '#0b5d4b', background_color: '#fbfaf6', display: 'standalone', start_url: '/' }, null, 1));
console.log('iconos ok');
