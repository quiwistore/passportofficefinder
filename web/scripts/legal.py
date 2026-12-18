# Ajusta los legales heredados al sitio nuevo (sin mapas embebidos, sin cdnjs, fuentes servidas desde el propio dominio)
import json, re, os
p = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'legal.json')
d = json.load(open(p))
for k, v in d.items():
    h = v['html'].replace('November 3, 2026', 'December 18, 2026')
    h = re.sub(r'<li>(?:(?!</li>).)*cdnjs(?:(?!</li>).)*</li>', '', h, flags=re.S)
    h = re.sub(r'<li>(?:(?!</li>).)*Google Fonts(?:(?!</li>).)*</li>', '<li><strong>Fonts</strong>: the typeface is served from this site, so no font request goes to another company.</li>', h, flags=re.S)
    h = re.sub(r'<li>(?:(?!</li>).)*Google Maps(?:(?!</li>).)*map frame(?:(?!</li>).)*</li>', '<li><strong>Google Maps</strong>: pages show no embedded map. Only if you click a "Directions" link does your browser open Google Maps, which then applies the <a href="https://policies.google.com/privacy">Google privacy policy</a>.</li>', h, flags=re.S)
    h = re.sub(r'<li><strong>Searches stay in your browser\.</strong>(?:(?!</li>).)*</li>', '<li><strong>ZIP searches stay in your browser.</strong> The ZIP code search downloads public lookup files and compares distances on your device. The ZIP code you type is not sent to us.</li>', h, flags=re.S)
    h = re.sub(r'<tr>(?:(?!</tr>).)*Google \(Maps\)(?:(?!</tr>).)*</tr>', '', h, flags=re.S)
    h = h.replace(' Only maps from Google may need cookies to load correctly.', '').replace('Cookies from Google (ads and, if shown, maps)', 'Cookies from Google (ads, if shown)').replace('Fonts, icons and map tiles loaded from other servers (described in the privacy policy) do not set cookies, but those servers do receive your IP address.', 'The site loads no fonts, icons or maps from other servers.')
    v['html'] = h
json.dump(d, open(p, 'w'), ensure_ascii=False)
for k, v in d.items():
    t = re.sub('<[^>]+>', ' ', v['html'])
    print(k, 'cdnjs' in t, 'map frame' in t, 'Google Fonts' in t, len(t))
