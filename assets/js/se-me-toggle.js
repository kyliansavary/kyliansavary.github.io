/* Single-engine (Pilot 100i) / Multi-engine (Seminole PA-44-180) switch.
   Every link to a maneuver deck that has a Seminole twin (<slug>-pa44) follows the choice.
   The choice is remembered on this device. */
(function () {
  var PAIRS = ['accelerated-stalls', 'after-landing-parking-securing', 'before-takeoff-check', 'emergency-descent',
    'engine-failure-after-liftoff', 'engine-starting', 'go-around', 'normal-approach-landing', 'normal-takeoff-climb',
    'power-off-stalls', 'power-on-stalls', 'preflight-assessment', 'rectangular-course', 's-turns', 'short-field-landing',
    'short-field-takeoff', 'slow-flight', 'steep-turns', 'systems-equipment-malfunctions', 'traffic-patterns',
    'turns-around-a-point'];
  var KEY = 'savary-aircraft';
  var hub = /\/maneuvers\/?(index\.html)?$/.test(location.pathname);
  var links = [];
  Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
    var h = a.getAttribute('href');
    var m = h.match(/^\/maneuvers\/([a-z0-9-]+)\/$/) || (hub && h.match(/^([a-z0-9-]+)\/$/));
    if (!m || PAIRS.indexOf(m[1]) < 0) return;
    var label = a.querySelector('.nm') || a;
    links.push({ a: a, se: h, me: h.replace(m[1] + '/', m[1] + '-pa44/'), label: label, text: label.textContent });
  });
  if (!links.length) return;

  var css = document.createElement('style');
  css.textContent = '.acsw{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:14px 0 18px;font:600 15px/1.2 system-ui,sans-serif}' +
    '.acsw span{opacity:.8}.acsw button{font:inherit;min-height:44px;padding:8px 14px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer;opacity:.7}' +
    '.acsw button[aria-pressed=true]{opacity:1;background:rgba(127,127,127,.18)}' +
    '.me-tag{font-size:.85em;opacity:.8}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.className = 'acsw';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'Airplane for the lessons');
  box.innerHTML = '<span>Lessons for:</span>' +
    '<button type="button" data-ac="se">Single-engine · Pilot 100i</button>' +
    '<button type="button" data-ac="me">Multi-engine · Seminole PA-44</button>';
  var anchor = document.querySelector('main h1') || document.querySelector('h1');
  var spot = anchor && anchor.closest('header') ? (document.querySelector('main') || anchor) : anchor;
  if (spot && spot.tagName === 'MAIN') spot.insertBefore(box, spot.firstChild);
  else if (spot) spot.insertAdjacentElement('afterend', box);
  else document.body.insertBefore(box, document.body.firstChild);

  function set(ac) {
    links.forEach(function (l) {
      l.a.setAttribute('href', ac === 'me' ? l.me : l.se);
      if (l.label === l.a) {
        l.a.textContent = l.text + (ac === 'me' ? ' · Seminole' : '');
      } else {
        l.label.textContent = l.text + (ac === 'me' ? ' · Seminole' : '');
      }
    });
    Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-ac') === ac));
    });
    try { localStorage.setItem(KEY, ac); } catch (e) {}
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-ac]');
    if (b) set(b.getAttribute('data-ac'));
  });
  var saved = 'se';
  try { saved = localStorage.getItem(KEY) || 'se'; } catch (e) {}
  set(saved === 'me' ? 'me' : 'se');
})();
