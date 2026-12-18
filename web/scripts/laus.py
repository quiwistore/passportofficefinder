# python3 web/scripts/laus.py fuentes/  -> fuentes/laus.json  (BLS LAUS por condado: anual 2025 + últimos 14 meses)
import openpyxl, json, sys, os
d = sys.argv[1]
out = {}
wb = openpyxl.load_workbook(os.path.join(d, 'laucnty25.xlsx'), read_only=True)
for r in wb.active.iter_rows(values_only=True):
    if r and r[0] and str(r[0]).startswith('CN') and r[1] and r[2]:
        f = f"{r[1]}{r[2]}"
        out.setdefault(f, {})['lf25'] = r[5] if isinstance(r[5], (int, float)) else None
        out[f]['ur25'] = r[8] if isinstance(r[8], (int, float)) else None
wb = openpyxl.load_workbook(os.path.join(d, 'laucntycur14.xlsx'), read_only=True)
per = set()
for r in wb.active.iter_rows(values_only=True):
    if r and r[0] and str(r[0]).startswith('CN') and r[1] and r[2]:
        f = f"{r[1]}{r[2]}"; p = str(r[4]).replace(' p', '').strip(); per.add(p)
        if isinstance(r[8], (int, float)):
            out.setdefault(f, {}).setdefault('m', {})[p] = [r[5], r[7], r[8]]
json.dump({'periodos': sorted(per), 'c': out}, open(os.path.join(d, 'laus.json'), 'w'))
print(len(out), sorted(per))
