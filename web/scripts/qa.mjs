// node web/scripts/qa.mjs <dist> <puerto> <prefijo-capturas> <url1> <url2> ...  -> capturas 390-full y 1440, desbordes, prueba de herramientas
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'node:fs';
const require = createRequire(process.env.HOME + '/Documents/Proyectos/herramientas-investigacion/');
const puppeteer = require('puppeteer-core');
const [dist, port, pref, ...urls] = process.argv.slice(2);
const CAP = process.env.HOME + '/Documents/Proyectos/housing-authority/capturas/detran/';
const srv = spawn('python3', ['-m', 'http.server', port], { cwd: dist, stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900));
const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
try {
  for (const u of urls) {
    const nm = u.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home';
    const pg = await br.newPage(); const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.setViewport({ width: 390, height: 844 }); await pg.goto(`http://localhost:${port}${u}`, { waitUntil: 'networkidle2' });
    const over = await pg.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.tw')).slice(0, 5).map((e) => `${e.tagName}.${e.className} ${Math.round(e.getBoundingClientRect().right)}`));
    await pg.screenshot({ path: `${CAP}${pref}-${nm}-390-full.png`, fullPage: true });
    await pg.setViewport({ width: 1440, height: 900 }); await pg.reload({ waitUntil: 'networkidle2' });
    const over2 = await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    await pg.screenshot({ path: `${CAP}${pref}-${nm}-1440.png` });
    console.log(u, 'desborde390:', over.length ? over.join(' | ') : 'no', 'desborde1440:', over2, 'errores:', errs.join(' | ') || 'no');
    await pg.close();
  }
  if (process.env.TOOL) { // prueba de la herramienta de ZIP
    const pg = await br.newPage(); await pg.setViewport({ width: 390, height: 844 });
    await pg.goto(`http://localhost:${port}${process.env.TOOL}`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1500));
    console.log('TOOL', process.env.TOOL, '=>', (await pg.evaluate(() => (document.querySelector('#zres, #res, #out') || {}).innerText || '')).slice(0, 600).replace(/\n+/g, ' / '));
    await pg.screenshot({ path: `${CAP}${pref}-tool-390.png`, fullPage: false });
  }
} finally { await br.close(); srv.kill(); }
