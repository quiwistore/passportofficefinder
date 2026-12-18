(function () {
  var form = document.getElementById('zf'); if (!form) return;
  var inp = document.getElementById('zip'), out = document.getElementById('zres'), F = null, Z = {};
  function hav(a, b, c, d) { var r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); var h = x * x + Math.cos(a * r) * Math.cos(c * r) * y * y; return 3958.8 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)); }
  function get(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var z = (inp.value || '').replace(/\D/g, '').slice(0, 5);
    if (z.length !== 5) { out.innerHTML = '<p class="msg">Enter a 5-digit ZIP code.</p>'; return; }
    out.innerHTML = '<p class="msg">Searching…</p>';
    var sat = document.getElementById('osat').checked, pho = document.getElementById('opho').checked;
    Promise.all([F ? F : get('/data/f.json'), Z[z[0]] ? Z[z[0]] : get('/data/z/' + z[0] + '.json')]).then(function (r) {
      F = r[0]; Z[z[0]] = r[1]; var c = r[1][z];
      if (!c) { out.innerHTML = '<p class="msg">We could not place ZIP ' + esc(z) + '. Try a nearby residential ZIP code (P.O. box and business-only ZIPs have no map area).</p>'; return; }
      var L = [];
      for (var i = 0; i < F.length; i++) { var f = F[i]; if (sat && !f[6]) continue; if (pho && !f[7]) continue; L.push([hav(c[0], c[1], f[3], f[4]), f]); }
      L.sort(function (a, b) { return a[0] - b[0]; });
      var top = L.slice(0, 8);
      if (!top.length) { out.innerHTML = '<p class="msg">No facility matches those filters.</p>'; return; }
      var h = '<p class="msg">' + (sat || pho ? 'Filtered results' : 'Closest acceptance facilities') + ' to ZIP ' + esc(z) + ' (straight-line miles):</p><ol>';
      top.forEach(function (x) {
        var f = x[1], url = f[5] ? '/facility/' + f[5] + '/' : '/' + f[9] + '/';
        h += '<li><span class="d">' + x[0].toFixed(1) + ' mi</span><a class="nm" href="' + url + '">' + esc(f[0]) + '</a><small>' + esc(f[11]) + ', ' + esc(f[1]) + ', ' + f[2] + (f[12] ? ' · ' + esc(f[12]) : '') + '</small><small>' + f[8] + ' h/week' + (f[6] ? ' · open Saturday' : '') + (f[7] ? ' · photos on site' : '') + (f[10] ? ' · post office' : '') + '</small></li>';
      });
      out.innerHTML = h + '</ol><p class="msg">Next: <a href="/passport-fee-calculator/">check your form and fees</a> before you go.</p>';
    }).catch(function () { out.innerHTML = '<p class="msg">The search data did not load. Check your connection and try again.</p>'; });
  });
  var q = new URLSearchParams(location.search).get('zip'); if (q) { inp.value = q; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); }
})();
