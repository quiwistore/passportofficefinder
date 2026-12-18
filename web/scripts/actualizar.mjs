// node web/scripts/actualizar.mjs : re-baja BLS LAUS, recalcula datos y reconstruye dist.
// El JSON de facilities del State Department hoy bloquea descargas automáticas (403): bajarlo a mano a data/facilities.json
// y regenerar data/facilities-clean.json antes de correr esto. Ver research/fuentes.txt.
import { execSync } from 'node:child_process';
const R = new URL('../../', import.meta.url).pathname;
const sh = (c) => execSync(c, { cwd: R, stdio: 'inherit' });
sh('curl -s -A "portfolio-data-fetch/1.0" -o fuentes/laucnty25.xlsx https://www.bls.gov/lau/laucnty25.xlsx');
sh('curl -s -A "portfolio-data-fetch/1.0" -o /tmp/lau14.zip https://www.bls.gov/web/metro/laucntycur14.zip && unzip -o -q /tmp/lau14.zip -d fuentes && rm /tmp/lau14.zip');
sh('python3 web/scripts/laus.py fuentes/');
sh('bash web/scripts/build.sh');
