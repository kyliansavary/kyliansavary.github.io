/* Search on the maneuver page. Every word typed must be in the lesson name or task code, in any order;
   hyphens do not matter. When nothing has them, one-letter typing mistakes are put right (two in a long
   word). When there is still nothing, a link carries the search to the home page, which looks in every slide. */
(function () {
  var q = document.getElementById('q'), out = document.getElementById('qs'), wait;
  if (!q) return;
  var small = /^(a|an|the|of|to|in|on|for|and|or|with|by)$/;
  function words(s) {
    return (s.toLowerCase().replace(/[’']/g, '').match(/[a-z0-9]+(?:\.[a-z0-9]+)*/g) || []).filter(function (w) { return !small.test(w); });
  }
  var voc = {}, items = Array.prototype.map.call(document.querySelectorAll('.it'), function (el) {
    var raw = el.getAttribute('data-q'), w = words(raw);
    w.forEach(function (x) { if (/^[a-z]{4,}$/.test(x)) voc[x] = 1; });
    return { el: el, raw: raw, words: w, joined: w.join('') };
  });
  function has(it, t) {
    var p = t.length > 3 ? t.replace(/([^s])s$/, '$1') : t;
    return it.words.some(function (w) { return p.length < 3 ? w.indexOf(p) === 0 : w.indexOf(p) >= 0; }) || (p.length > 5 && it.joined.indexOf(p) >= 0);
  }
  function find(v, ts) {
    return items.filter(function (it) { return it.raw.indexOf(v) >= 0 || (ts.length && ts.every(function (t) { return has(it, t); })); });
  }
  function dist(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) for (d[i] = [i], j = 1; j <= b.length; j++) {
      d[i][j] = !i ? j : Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  function spell(t) {
    if (t.length < 4 || /[\d.]/.test(t) || items.some(function (it) { return has(it, t); })) return t;
    var best = t, least = (t.length > 7 ? 2 : 1) + 1;
    for (var w in voc) { var d = dist(t, w) + (w[0] === t[0] ? 0 : .5); if (d < least) { least = d; best = w; } }
    return best;
  }
  function tell(n, typed, used) {
    out.textContent = !typed ? '' : n ? n + (n === 1 ? ' match' : ' matches') + (used ? ' for “' + used + '”' : '') : 'No maneuver lesson matches “' + typed + '”. ';
    if (!typed || n) return;
    var a = document.createElement('a');
    a.href = '/?q=' + encodeURIComponent(typed);
    a.textContent = 'Search all lessons and slides for “' + typed + '”';
    out.appendChild(a);
  }
  function draw() {
    var typed = q.value.trim(), v = typed.toLowerCase(), ts = words(v), used = '', hits = find(v, ts);
    if (!hits.length && ts.length) {
      var fixed = ts.map(spell);
      if (fixed.join(' ') !== ts.join(' ') && (hits = find(fixed.join(' '), fixed)).length) used = fixed.join(' ');
    }
    items.forEach(function (it) { it.el.classList.toggle('hide', hits.indexOf(it) < 0); });
    Array.prototype.forEach.call(document.querySelectorAll('.cert'), function (s) { s.classList.toggle('hide', !s.querySelector('.it:not(.hide)')); });
    /* a short wait, so a screen reader hears the result and not every letter */
    clearTimeout(wait);
    if (out) wait = setTimeout(function () { tell(hits.length, typed, used); }, 300);
  }
  q.addEventListener('input', draw);
  if (q.value) draw(); /* Back from a lesson: the browser keeps what was typed */
})();
