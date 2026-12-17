/* HeroRotator – 3 animace se střídají prolínáním. Video se načte až při zobrazení; mobil na výšku dostane 9:16 výřez.
   Respektuje prefers-reduced-motion (zůstane plakát), skrytý tab (pauza) a ruční pauzu. */
(function () {
  var root = document.querySelector('[data-hrot]'); if (!root) return;
  var slides = [].slice.call(root.querySelectorAll('.hrot__slide'));
  var dots = [].slice.call(root.querySelectorAll('[data-goto]'));
  var toggle = root.querySelector('[data-hrot-toggle]');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var portrait = window.matchMedia('(max-width: 760px) and (orientation: portrait)').matches;
  var small = window.matchMedia('(max-width: 799px)').matches;
  var base = window.SU.base, cur = 0, paused = reduced, MAXT = 12;
  var vids = slides.map(function (s) { return s.querySelector('video'); });
  vids.forEach(function (v) {
    if (portrait) v.poster = v.dataset.posterM;
    v.dataset.src = portrait ? v.dataset.srcM : small ? v.dataset.srcS : v.dataset.srcD;
  });
  function load(v) { if (!v.getAttribute('src')) { v.src = v.dataset.src; v.load(); } }
  function icon(n) { toggle.innerHTML = '<svg class="i" aria-hidden="true"><use href="' + base + 'img/icons.svg#' + n + '"/></svg>'; toggle.setAttribute('aria-label', n === 'play' ? 'Přehrát animace' : 'Pozastavit animace'); }
  function prog(i, p) { var b = dots[i].querySelector('.hrot__prog i'); if (b) b.style.transform = 'scaleX(' + Math.min(1, p) + ')'; }
  function show(i) {
    var prev = cur; cur = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('is-on', k === cur); });
    dots.forEach(function (d, k) { d.setAttribute('aria-selected', String(k === cur)); prog(k, k < cur ? 1 : 0); });
    var v = vids[cur]; load(v);
    try { v.currentTime = 0; } catch (e) {}
    if (!paused) v.play().catch(function () {});
    if (prev !== cur) setTimeout(function () { vids[prev].pause(); }, 900);
    load(vids[(cur + 1) % vids.length]); // předem načíst další
  }
  vids.forEach(function (v, k) {
    v.addEventListener('timeupdate', function () {
      if (k !== cur) return;
      var d = Math.min(v.duration || MAXT, MAXT); prog(k, v.currentTime / d);
      if (v.currentTime >= d - .35) show(cur + 1);
    });
    v.addEventListener('ended', function () { if (k === cur) show(cur + 1); });
  });
  dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.dataset.goto); }); });
  toggle.addEventListener('click', function () {
    paused = !paused; icon(paused ? 'play' : 'pause');
    if (paused) vids[cur].pause(); else { load(vids[cur]); vids[cur].play().catch(function () {}); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) vids[cur].pause(); else if (!paused) vids[cur].play().catch(function () {}); });
  icon(paused ? 'play' : 'pause');
  if (!reduced) { load(vids[0]); vids[0].play().catch(function () {}); load(vids[1]); }
})();
