#!/bin/bash
# Lighthouse 12.6.1 (mobile) sobre dist. uso: lh.sh <dist> <puerto> <salida> <url>...
D=$1; P=$2; O=$3; shift 3
cd "$D"; python3 -m http.server $P > /dev/null 2>&1 & SRV=$!; sleep 1
export PATH="$HOME/.nvm/versions/node/v24.14.1/bin:$PATH"
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
: > $O
for u in "$@"; do
  n=$(echo "$u" | tr '/' '_')
  npx -y lighthouse@12.6.1 "http://localhost:$P$u" --quiet --chrome-flags="--headless=new" --output=json --output-path=/tmp/lh$P$n.json > /dev/null 2>&1
  python3 -c "import json;d=json.load(open('/tmp/lh$P$n.json'));c=d['categories'];a=d['audits'];print('$u',{k:round(v['score']*100) for k,v in c.items()},'CLS',a['cumulative-layout-shift']['numericValue'],'LCP',round(a['largest-contentful-paint']['numericValue']),[k for k,x in a.items() if x.get('score') is not None and x['score']<1 and x.get('scoreDisplayMode')=='binary'])" >> $O
  rm -f /tmp/lh$P$n.json
done
kill $SRV; echo DONE >> $O
