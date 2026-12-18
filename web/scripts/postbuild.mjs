// Postbuild: _routes.json (la Function solo corre en /facility/* y rutas de estado), _headers de caché, chequeo de URLs congeladas.
import fs from 'node:fs';
const R = new URL('../../', import.meta.url).pathname; const D = R + 'dist/';
const EST = JSON.parse(fs.readFileSync(R + 'web/src/data/est.json', 'utf8'));
const include = ['/facility/*', ...EST.map((e) => `/${e.slug}/*`)];
fs.writeFileSync(D + '_routes.json', JSON.stringify({ version: 1, include, exclude: [] }));
fs.writeFileSync(D + '_headers', `/s.css\n  Cache-Control: public, max-age=86400\n/i.svg\n  Cache-Control: public, max-age=86400\n/data/*\n  Cache-Control: public, max-age=86400\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
// URLs publicadas = sitemap; se congelan en research/urls-congeladas.txt
const sm = fs.readFileSync(D + 'sitemap.xml', 'utf8'); const urls = [...sm.matchAll(/<loc>https:\/\/passportofficefinder\.com([^<]+)<\/loc>/g)].map((m) => m[1]);
const f = R + 'research/urls-congeladas.txt';
if (fs.existsSync(f)) { const prev = fs.readFileSync(f, 'utf8').trim().split('\n'); const faltan = prev.filter((u) => !urls.includes(u)); if (faltan.length) { console.error('URLs congeladas que desaparecieron:', faltan.slice(0, 10)); process.exit(1); } }
else fs.writeFileSync(f, urls.join('\n') + '\n');
// sanity: ninguna URL publicada puede estar en el mapa de 301
const red = JSON.parse(fs.readFileSync(R + 'functions/redirects.json', 'utf8'));
const choque = urls.filter((u) => red[u]); if (choque.length) { console.error('URL publicada con 301:', choque.slice(0, 5)); process.exit(1); }
console.log('postbuild ok', urls.length, 'URLs, rutas function', include.length);
