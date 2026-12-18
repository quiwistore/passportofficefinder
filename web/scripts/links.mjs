// node links.mjs <dist> : links internos rotos, notas internas, similitud de fichas (6-gramas)
import fs from 'node:fs'; import path from 'node:path';
const D = path.resolve(process.argv[2]);
const files = fs.readdirSync(D, { recursive: true }).filter((f) => f.endsWith('.html'));
const ok = new Set(files.map((f) => '/' + f.replace(/index\.html$/, '').replace(/\\/g, '/')));
const assets = new Set(fs.readdirSync(D, { recursive: true }).map((f) => '/' + f.replace(/\\/g, '/')));
let rotos = {}, notas = 0;
for (const f of files) {
  const h = fs.readFileSync(path.join(D, f), 'utf8');
  for (const m of h.matchAll(/href="(\/[^"#?]*)/g)) { const u = m[1]; if (ok.has(u) || assets.has(u)) continue; (rotos[u] ||= []).push(f); }
  if (/TODO|FIXME|lorem|>null<|undefined|\bNaN\b|\[object/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) { notas++; if (notas < 6) console.log('sospechoso:', f, (h.replace(/<script[\s\S]*?<\/script>/g, '').match(/.{40}(TODO|FIXME|lorem|\bnull\b<|undefined|NaN|\[object).{40}/i) || [''])[0]); }
}
console.log('paginas', files.length, 'links rotos', Object.keys(rotos).length, Object.entries(rotos).slice(0, 8).map(([u, f]) => u + ' <- ' + f[0]).join('\n'));
console.log('paginas con texto sospechoso', notas);
// similitud entre fichas
const txt = (f) => fs.readFileSync(path.join(D, f), 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<header[\s\S]*?<\/header>|<footer[\s\S]*?<\/footer>|<div class="note-bar">[\s\S]*?<\/div><\/div>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase().split(' ');
const ng = (w) => { const s = new Set(); for (let i = 0; i + 6 <= w.length; i++) s.add(w.slice(i, i + 6).join(' ')); return s; };
const pref = process.argv[3] || 'facility/';
const fich = files.filter((f) => f.startsWith(pref)); const muestra = []; for (let i = 0; i < 40 && fich.length; i++) muestra.push(fich[Math.floor((i * 7919) % fich.length)]);
let tot = 0, k = 0, max = 0;
for (let i = 0; i + 1 < muestra.length; i += 2) { const a = ng(txt(muestra[i])), b = ng(txt(muestra[i + 1])); let c = 0; for (const x of a) if (b.has(x)) c++; const s = c / Math.min(a.size, b.size); tot += s; k++; max = Math.max(max, s); }
console.log(`similitud 6-gramas ${pref}: media ${(tot / k * 100).toFixed(0)}% max ${(max * 100).toFixed(0)}% (${k} pares)`);
