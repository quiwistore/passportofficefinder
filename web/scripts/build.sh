#!/bin/bash
# Build completo: datos -> astro -> optimizar -> postbuild -> auditoría
set -e
export PATH="$HOME/.nvm/versions/node/v24.14.1/bin:$PATH"
cd "$(dirname "$0")/.."
node scripts/preparar.mjs
rm -rf ../dist
npx astro build > /tmp/pof-build.log 2>&1 || { tail -30 /tmp/pof-build.log; exit 1; }
tail -2 /tmp/pof-build.log
node ../../../herramientas-investigacion/optimizar.mjs ../dist | tail -1
node scripts/postbuild.mjs
node ../../../herramientas-investigacion/auditar-seo.mjs ../dist --sin-ads 2>&1 | tail -8 || true
node scripts/links.mjs ../dist
