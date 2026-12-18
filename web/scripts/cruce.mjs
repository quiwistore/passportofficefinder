// node cruce.mjs <distA> <distB> [prefA] [prefB]: similitud de 6-gramas de texto visible entre dos webs (muestra de 30 páginas de cada una)
import fs from 'node:fs'; import path from 'node:path';
const [A, B, pa = '', pb = ''] = process.argv.slice(2);
const lst = (d, p) => fs.readdirSync(d, { recursive: true }).filter((f) => f.endsWith('index.html') && f.startsWith(p));
const txt = (f) => fs.readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').toLowerCase().split(' ');
const ng = (w) => { const s = new Set(); for (let i = 0; i + 6 <= w.length; i++) s.add(w.slice(i, i + 6).join(' ')); return s; };
const pick = (d, p) => { const l = lst(d, p); return Array.from({ length: Math.min(30, l.length) }, (_, i) => path.join(d, l[Math.floor(i * l.length / 30)])); };
const sa = pick(A, pa).map((f) => ng(txt(f))); const sb = pick(B, pb).map((f) => ng(txt(f)));
const glB = new Set(); for (const s of sb) for (const x of s) glB.add(x);
let tot = 0, max = 0; for (const s of sa) { let c = 0; for (const x of s) if (glB.has(x)) c++; const r = c / s.size; tot += r; max = Math.max(max, r); }
console.log(`6-gramas de A presentes en B: media ${(tot / sa.length * 100).toFixed(1)}% max ${(max * 100).toFixed(1)}%`);
