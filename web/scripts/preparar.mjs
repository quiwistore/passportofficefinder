// node web/scripts/preparar.mjs  (desde la raíz del repo)
// Une el dataset oficial iafdb (State Dept) con Census (ZCTA, condados) y calcula los datos propios de cada ficha.
import fs from 'node:fs';
const R = new URL('../../', import.meta.url).pathname;
const rd = (p) => fs.readFileSync(R + p, 'utf8');
const RAW = JSON.parse(rd('data/facilities.json'));          // dump oficial iafdb (17/07/2026)
const CLEAN = JSON.parse(rd('data/facilities-clean.json'));  // mismo dump, campos normalizados + slugs congelados
const AG = JSON.parse(rd('fuentes/agencias-2026-12.json'));  // 28 agencias, travel.state.gov (dic 2026)
const OUT = R + 'web/src/data/'; const PUB = R + 'web/public/data/';
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(PUB + 'z', { recursive: true });

// ---------- Census ----------
const zc = {}; // zcta -> [lat,lng]
for (const l of rd('fuentes/2024_Gaz_zcta_national.txt').split('\n').slice(1)) { const c = l.split('\t'); if (c.length > 6) zc[c[0].trim()] = [+c[5], +c[6]]; }
const cty = {}; // fips -> {name, st, lat, lng}
for (const l of rd('fuentes/2024_Gaz_counties_national.txt').split('\n').slice(1)) { const c = l.split('\t'); if (c.length > 9) cty[c[1]] = { name: c[3], st: c[0], lat: +c[8], lng: +c[9].trim() }; }
const z2c = {}; // zcta -> fips (mayor superficie)
for (const l of rd('fuentes/zcc.txt').split('\n').slice(1)) { const c = l.split('|'); if (!c[1] || !c[9]) continue; const a = +c[16]; if (!z2c[c[1]] || a > z2c[c[1]][1]) z2c[c[1]] = [c[9], a]; }
const cntyByState = {}; for (const [f, c] of Object.entries(cty)) (cntyByState[c.st] ||= []).push(f);

const hav = (a, b) => { const r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r; const x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2; return 3958.8 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)); };
const r1 = (n) => Math.round(n * 10) / 10;

// ---------- Texto ----------
const CALLE = {ST:"St",RD:"Rd",DR:"Dr",LN:"Ln",CT:"Ct",PL:"Pl",PKWY:"Pkwy",BLVD:"Blvd",HWY:"Hwy",STE:"Ste",CTR:"Ctr",TRL:"Trl",SQ:"Sq",CIR:"Cir",TPKE:"Tpke",PLZ:"Plz",BLDG:"Bldg",FLR:"Flr",HTS:"Hts",XING:"Xing",PK:"Pk",CRT:"Crt",TWP:"Twp",MT:"Mt",FT:"Ft",JR:"Jr","DR.":"Dr.","ST.":"St."};
const ACR = new Set(['USPS', 'PO', 'CPU', 'NW', 'NE', 'SW', 'SE', 'II', 'III', 'IV', 'DMV', 'UPS', 'YMCA', 'AFB', 'NAS', 'USCG', 'US', 'U.S.', 'HWY', 'FM', 'SR', 'CR', 'DC', 'LLC']);
const SMALL = new Set(['of', 'the', 'and', 'at', 'in', 'for', 'on', 'a', 'de', 'del', 'la', 'to']);
const STATES2 = new Set('AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR GU VI AS MP'.split(' '));
function titulo(s, esDir = false) {
  const w = s.replace(/\s+/g, ' ').trim().split(' ');
  return w.map((t, i) => {
    const up = t.toUpperCase(); const letras = up.replace(/[^A-Z]/g, '');
    if (/^\d+(ST|ND|RD|TH)$/.test(up)) return t.toLowerCase();
    if (/^\d/.test(t)) return t.toUpperCase();
    { const k = up.replace(/[(),]/g, ''); if (CALLE[k] && !(k==='FT'&&!esDir)) return t.replace(k, CALLE[k]); if (ACR.has(k)) return up; }
    if (i === w.length - 1 && STATES2.has(up) && !esDir) return up;
    if (esDir && ['N', 'S', 'E', 'W', 'N.', 'S.', 'E.', 'W.'].includes(up)) return up;
    if (letras.length >= 2 && letras.length <= 4 && !/[AEIOUY]/.test(letras)) return up;
    const low = t.toLowerCase();
    if (i > 0 && SMALL.has(low)) return low;
    return low.replace(/(^|[-(/])([a-z])/g, (m, p, c) => p + c.toUpperCase()).replace(/^(['"]?)([a-z])/, (m, p, c) => p + c.toUpperCase()).replace(/^Mc([a-z])/, (m, c) => 'Mc' + c.toUpperCase()).replace(/^O'([a-z])/, (m, c) => "O'" + c.toUpperCase());
  }).join(' ');
}
function oracion(s) {
  if (!s) return '';
  let t = s.replace(/\s+/g, ' ').trim();
  const letras = t.replace(/[^A-Za-z]/g, ''); const mayus = letras.replace(/[^A-Z]/g, '').length;
  if (letras.length && mayus / letras.length > 0.6) t = t.toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g, (m, p, c) => p + c.toUpperCase());
  return t.replace(/\b(usps|ds-11|ds-82|ds-3053|ds-64|am|pm)\b/gi, (m) => m.toUpperCase()).replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december)\b/gi, (m) => m[0].toUpperCase() + m.slice(1).toLowerCase());
}
const hm = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const fmt = (min) => { let h = Math.floor(min / 60), m = min % 60; const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${ap}`; };
const DIAS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
function horario(raw) {
  const dias = DIAS.map(() => []);
  for (const seg of (raw || '').split(';')) {
    const [d, t] = seg.split(','); if (!t) continue; const p = t.split('-'); if (p.length < 5 || !p[0] || !p[1]) continue;
    const o = hm(p[0]), c = hm(p[1]); if (c <= o) continue;
    const ls = p[2] ? hm(p[2]) : null, le = p[3] ? hm(p[3]) : null; const ap = +p[4];
    for (const ch of d) { const i = +ch; if (i >= 0 && i <= 6) dias[i].push({ o, c, ls, le, ap: ap === 1 || ap === 3 }); }
  }
  let sem = 0, abiertos = 0, apMin = 0, lunch = false, early = null, late = null;
  dias.forEach((ss, i) => { if (ss.length) abiertos++; for (const s of ss) { const lu = s.ls != null && s.le != null && s.le > s.ls; const dur = s.c - s.o - (lu ? s.le - s.ls : 0); sem += dur; if (s.ap) apMin += dur; if (lu) lunch = true; if (i < 5) { early = early == null ? s.o : Math.min(early, s.o); late = late == null ? s.c : Math.max(late, s.c); } } });
  const txt = dias.map((ss, i) => ({ d: DIAS[i], t: ss.length ? ss.map((s) => s.ls != null && s.le != null && s.le > s.ls ? `${fmt(s.o)}–${fmt(s.ls)}, ${fmt(s.le)}–${fmt(s.c)}` : `${fmt(s.o)}–${fmt(s.c)}`).join('; ') : null, ap: ss.some((s) => s.ap) }));
  return { txt, horas: r1(sem / 60), dias: abiertos, sab: dias[5].length > 0, dom: dias[6].length > 0, lunch, early: early != null ? fmt(early) : null, earlyMin: early, late: late != null ? fmt(late) : null, lateMin: late, apShare: sem ? Math.round(apMin / sem * 100) : null };
}
function tipo(n, usps) {
  const u = n.toUpperCase();
  if (usps || /POST OFFICE|\bPO\b|\bSTATION\b|USPS|\bP\.O\./.test(u)) return 'post-office';
  if (/LIBRARY|LIBRARIES/.test(u)) return 'library';
  if (/CLERK|COURT|RECORDER|PROBATE|PROTHONOTARY|REGISTER OF DEEDS|CIRCUIT/.test(u)) return 'clerk';
  if (/UNIVERSITY|COLLEGE|\bCPU\b|CAMPUS/.test(u)) return 'university';
  if (/AIR FORCE|\bAFB\b|NAVAL|ARMY|MILITARY|\bNAS\b|MARINE CORPS|COAST GUARD|\bBASE\b|\bFORT [A-Z]+ (MPS|PASSPORT)/.test(u)) return 'military';
  if (/CITY OF|\bTOWN\b|VILLAGE|BOROUGH|TOWNSHIP|COUNTY|MUNICIPAL|CITY HALL|PARISH|\bCITY\b/.test(u)) return 'local-gov';
  return 'other';
}

// ---------- Facilities ----------
const zip3 = {}; for (const [z, c] of Object.entries(zc)) (zip3[z.slice(0, 3)] ||= []).push(c);
const F = CLEAN.map((c) => {
  const raw = RAW[c.id]; const h = horario(raw[5]);
  const zip = (c.zip || '').slice(0, 5); let geo = zc[zip], approx = false;
  return { id: c.id, slug: c.slug, name: titulo(c.name), street: titulo(c.street, true).replace(/\s+,/g, ','), city: c.city, st: c.state, stName: c.stateName, stSlug: c.stateSlug, citySlug: c.citySlug, zip, phone: c.phone || null, web: c.website || null, usps: !!c.usps, acc: !!c.accessible, photo: !!c.photoOnsite, photoNear: !!c.photoNearby, note: c.usps ? null : oracion(c.note || '') || null, h, geo, approx, tipo: tipo(c.name, c.usps), fips: z2c[zip]?.[0] || null };
});
// coordenadas de respaldo: promedio de la ciudad, luego del zip3
const porCiudad = {}; for (const f of F) if (f.geo) (porCiudad[f.stSlug + '/' + f.citySlug] ||= []).push(f.geo);
const prom = (arr) => [arr.reduce((s, x) => s + x[0], 0) / arr.length, arr.reduce((s, x) => s + x[1], 0) / arr.length];
let sinGeo = 0;
for (const f of F) if (!f.geo) { const a = porCiudad[f.stSlug + '/' + f.citySlug] || zip3[f.zip.slice(0, 3)]; if (a) { f.geo = prom(a); f.approx = true; } else sinGeo++; }
for (const f of F) if (!f.fips && f.geo) { let best = null, bd = 1e9; for (const fp of cntyByState[f.st] || []) { const d = hav(f.geo, [cty[fp].lat, cty[fp].lng]); if (d < bd) { bd = d; best = fp; } } f.fips = best; f.fipsApprox = true; }
for (const f of F) f.county = f.fips && cty[f.fips] ? cty[f.fips].name : null;
console.log('facilities', F.length, 'sin geo', sinGeo, 'geo aproximada', F.filter((f) => f.approx).length);

// agencias
const ZGEO = { '02222': '02114', '75242': '75202', '00940': '00909' };
for (const a of AG) { a.geo = zc[ZGEO[a.zip] || a.zip]; if (!a.geo) console.log('agencia sin geo', a.slug); }
// cercanas + agencia más cercana
for (const f of F) {
  if (!f.geo) { f.near = []; continue; }
  const ds = []; for (const g of F) if (g !== f && g.geo) { const d = hav(f.geo, g.geo); if (d < 60) ds.push([d, g]); }
  ds.sort((a, b) => a[0] - b[0]);
  f.n10 = ds.filter((x) => x[0] <= 10).length; f.n25 = ds.filter((x) => x[0] <= 25).length;
  f.near = ds.slice(0, 5).map(([d, g]) => ({ id: g.id, mi: r1(d) }));
  f.nearSat = (ds.find(([d, g]) => g.h.sab) || [])[1]?.id || null; f.nearSatMi = r1((ds.find(([d, g]) => g.h.sab) || [null])[0] || 0);
  f.nearPhoto = (ds.find(([d, g]) => g.photo) || [])[1]?.id || null; f.nearPhotoMi = r1((ds.find(([d, g]) => g.photo) || [null])[0] || 0);
  let ba = null, bd = 1e9; for (const a of AG) if (a.geo) { const d = hav(f.geo, a.geo); if (d < bd) { bd = d; ba = a.slug; } }
  f.ag = ba; f.agMi = Math.round(bd);
}

// ---------- Agregados ----------
const LAUS = JSON.parse(rd('fuentes/laus.json')).c;
const byId = Object.fromEntries(F.map((f) => [f.id, f]));
const est = {}; // estado -> stats
for (const f of F) {
  const e = (est[f.stSlug] ||= { slug: f.stSlug, name: f.stName, st: f.st, n: 0, sab: 0, photo: 0, acc: 0, tipos: {}, condados: new Set(), ciudades: {}, horas: [] });
  e.n++; if (f.h.sab) e.sab++; if (f.photo) e.photo++; if (f.acc) e.acc++; e.tipos[f.tipo] = (e.tipos[f.tipo] || 0) + 1; if (f.fips) e.condados.add(f.fips); (e.ciudades[f.citySlug] ||= []).push(f.id); e.horas.push(f.h.horas);
}
const mediana = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
for (const e of Object.values(est)) {
  const todos = cntyByState[e.st] || []; e.cTot = todos.length; e.cCon = e.condados.size;
  e.sinFac = todos.filter((fp) => !e.condados.has(fp)).map((fp) => ({ fips: fp, name: cty[fp].name, lf: LAUS[fp]?.lf25 || null })).sort((a, b) => (b.lf || 0) - (a.lf || 0));
  e.medHoras = mediana(e.horas);
  const ags = {}; for (const f of F) if (f.stSlug === e.slug && f.ag) ags[f.ag] = (ags[f.ag] || 0) + 1; e.ags = Object.entries(ags).sort((a, b) => b[1] - a[1]).map(([s, n]) => ({ s, n }));
  delete e.condados; delete e.horas;
}
// percentil de horas dentro del estado
for (const f of F) { const hs = F.filter((g) => g.stSlug === f.stSlug).map((g) => g.h.horas); f.pctHoras = Math.round(hs.filter((x) => x < f.h.horas).length / hs.length * 100); }
// condado
const porCondado = {}; for (const f of F) if (f.fips) (porCondado[f.fips] ||= []).push(f.id);
for (const f of F) { f.cN = f.fips ? porCondado[f.fips].length : null; f.lf = f.fips ? LAUS[f.fips]?.lf25 || null : null; }

// ---------- Fase 1 ----------
const GSC = JSON.parse(rd('research/gsc-paginas-480d.json'));
const conClic = new Set(GSC.filter((x) => x.clicks >= 1).map((x) => x.keys[0].replace(/^https?:\/\/[^/]+/, '')));
const conImpr = Object.fromEntries(GSC.map((x) => [x.keys[0].replace(/^https?:\/\/[^/]+/, ''), x.impressions]));
const LIM_FICHAS = +(process.env.LIM_FICHAS || 1000);
const orden = [...F].filter((f) => f.geo && !f.h.vacio).sort((a, b) => (b.lf || 0) / Math.max(1, b.cN) * 0 + (b.lf || 0) - (a.lf || 0));
const p1 = new Set();
for (const f of F) if (conClic.has(`/facility/${f.slug}/`)) p1.add(f.id);
for (const f of orden) { if (p1.size >= LIM_FICHAS) break; if (f.h.horas > 0) p1.add(f.id); }
for (const f of F) f.p1 = p1.has(f.id);
// ciudades: >=2 facilities y al menos 1 ficha fase 1
const ciudades = [];
for (const e of Object.values(est)) for (const [cs, ids] of Object.entries(e.ciudades)) {
  if (ids.length < 2) continue; const fs_ = ids.map((i) => byId[i]); if (!fs_.some((f) => f.p1) && !conClic.has(`/${e.slug}/${cs}/`)) continue;
  ciudades.push({ st: e.slug, slug: cs, name: fs_[0].city, stName: e.name, ids, county: fs_[0].county });
}
const LIM_CIUDADES = +(process.env.LIM_CIUDADES || 700);
ciudades.sort((a, b) => b.ids.length - a.ids.length || (byId[b.ids[0]].lf || 0) - (byId[a.ids[0]].lf || 0));
const ciudadesP1 = ciudades.slice(0, LIM_CIUDADES);
const setCiudad = new Set(ciudadesP1.map((c) => c.st + '/' + c.slug));
for (const f of F) f.cityPage = setCiudad.has(f.stSlug + '/' + f.citySlug);
for (const e of Object.values(est)) e.nFichas = F.filter((f) => f.stSlug === e.slug && f.p1).length;
console.log('fichas fase1', p1.size, 'ciudades fase1', ciudadesP1.length, 'de', ciudades.length);

// ---------- Agencias: alcance calculado ----------
for (const a of AG) {
  const mine = F.filter((f) => f.ag === a.slug);
  a.nFac = mine.length; const sts = {}; for (const f of mine) sts[f.stSlug] = (sts[f.stSlug] || 0) + 1;
  a.states = Object.entries(sts).sort((x, y) => y[1] - x[1]).map(([s, n]) => ({ s, name: est[s].name, n }));
  const dist = mine.map((f) => f.agMi).sort((x, y) => x - y); a.medMi = mediana(dist); a.maxMi = dist[dist.length - 1] || 0;
  a.within50 = dist.filter((d) => d <= 50).length;
  // otras agencias más cercanas
  a.otras = AG.filter((b) => b !== a && b.geo && a.geo).map((b) => ({ s: b.slug, name: b.name, mi: Math.round(hav(a.geo, b.geo)) })).sort((x, y) => x.mi - y.mi).slice(0, 3);
  a.cerca = mine.filter((f) => f.p1).sort((x, y) => x.agMi - y.agMi).slice(0, 8).map((f) => f.id);
}

// ---------- Salidas ----------
const slim = (f) => ({ id: f.id, slug: f.slug, name: f.name, street: f.street, city: f.city, st: f.st, stName: f.stName, stSlug: f.stSlug, citySlug: f.citySlug, zip: f.zip, phone: f.phone, web: f.web, usps: f.usps, acc: f.acc, photo: f.photo, photoNear: f.photoNear, note: f.note, h: f.h, geo: f.geo && [r1(f.geo[0] * 1000) / 1000, r1(f.geo[1] * 1000) / 1000], approx: f.approx, tipo: f.tipo, county: f.county, fipsApprox: !!f.fipsApprox, near: f.near, n10: f.n10, n25: f.n25, nearSat: f.nearSat, nearSatMi: f.nearSatMi, nearPhoto: f.nearPhoto, nearPhotoMi: f.nearPhotoMi, ag: f.ag, agMi: f.agMi, pctHoras: f.pctHoras, cN: f.cN, p1: f.p1, cityPage: f.cityPage });
fs.writeFileSync(OUT + 'f.json', JSON.stringify(F.map(slim)));
fs.writeFileSync(OUT + 'est.json', JSON.stringify(Object.values(est).sort((a, b) => a.name.localeCompare(b.name))));
fs.writeFileSync(OUT + 'ciudades.json', JSON.stringify(ciudadesP1));
fs.writeFileSync(OUT + 'ag.json', JSON.stringify(AG));
// herramienta ZIP: facilities compactas + centroides por primer dígito
const tool = F.filter((f) => f.geo).map((f) => [f.name, f.city, f.st, r1(f.geo[0] * 1000) / 1000, r1(f.geo[1] * 1000) / 1000, f.p1 ? f.slug : '', f.h.sab ? 1 : 0, f.photo ? 1 : 0, f.h.horas, f.cityPage ? `${f.stSlug}/${f.citySlug}` : f.stSlug, f.usps ? 1 : 0, f.street, f.phone || '']);
fs.writeFileSync(PUB + 'f.json', JSON.stringify(tool));
const zd = {}; for (const [z, c] of Object.entries(zc)) (zd[z[0]] ||= {})[z] = [Math.round(c[0] * 1000) / 1000, Math.round(c[1] * 1000) / 1000];
for (const [d, m] of Object.entries(zd)) fs.writeFileSync(PUB + `z/${d}.json`, JSON.stringify(m));
// 301: fichas y ciudades viejas fuera de fase 1
const red = {};
for (const f of F) if (!f.p1) red[`/facility/${f.slug}/`] = f.cityPage ? `/${f.stSlug}/${f.citySlug}/` : `/${f.stSlug}/`;
const viejasCiudades = new Set(F.map((f) => `${f.stSlug}/${f.citySlug}`));
for (const c of viejasCiudades) if (!setCiudad.has(c)) red[`/${c}/`] = `/${c.split('/')[0]}/`;
fs.writeFileSync(R + 'functions/redirects.json', JSON.stringify(red));
const fase2 = F.filter((f) => !f.p1).map((f) => `/facility/${f.slug}/`);
fs.writeFileSync(R + 'research/fase2.txt', fase2.join('\n') + '\n');
console.log('redirects', Object.keys(red).length, 'tool rows', tool.length);
