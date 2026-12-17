/* Výběr bytů K Cihelnám: situace (6 vstupů) + matice dům/vchod/patro + filtry, řazení, náhled, URL stav.
   Řádky bytů jsou vyrenderované na serveru (SEO, no-JS); skript je jen filtruje, řadí a propojuje s plánem. */
(function () {
  var root = document.querySelector('[data-selector]'); if (!root) return;
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
  var base = window.SU.base, F = window.SUfmt, STATUS = F.status;
  var FL = { '1.NP': '1. NP', '2.NP': '2. NP', '3.NP': '3. NP' };
  var BD = { 1: 'BD1', 2: 'BD1', 3: 'BD2', 4: 'BD2', 5: 'BD3', 6: 'BD3' };
  var list = $('[data-list]'), rows = $$('.urow', list), units = {}, rowById = {};
  rows.forEach(function (r) { rowById[r.dataset.u] = r; });
  var fa = $('[data-f-area]'), AMIN = +fa.min;
  var st = { ents: [], layouts: [], floors: [], out: [], area: AMIN, sort: 'default', demo: false };

  /* ---------- URL <-> stav */
  function fromURL() {
    var p = new URLSearchParams(location.search);
    if (p.get('vchod')) st.ents = p.get('vchod').split(',').map(Number).filter(Boolean);
    if (p.get('dum')) { var b = p.get('dum'); st.ents = Object.keys(BD).filter(function (e) { return BD[e] === b; }).map(Number); }
    if (p.get('dispozice')) st.layouts = p.get('dispozice').replace(/ /g, '+').split(',');
    if (p.get('podlazi')) st.floors = p.get('podlazi').split(',');
  }
  function toURL() {
    var p = new URLSearchParams();
    if (st.ents.length) p.set('vchod', st.ents.join(','));
    if (st.layouts.length) p.set('dispozice', st.layouts.join(','));
    if (st.floors.length) p.set('podlazi', st.floors.join(','));
    var q = p.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
  }

  /* ---------- filtrování */
  function matchData(d, ignoreEnt) {
    if (!ignoreEnt && st.ents.length && st.ents.indexOf(+d.e) < 0) return false;
    if (st.layouts.length && st.layouts.indexOf(d.layout) < 0) return false;
    if (st.floors.length && st.floors.indexOf(d.floor) < 0) return false;
    if (st.out.length && !st.out.every(function (o) { return (' ' + d.out + ' ').indexOf(' ' + o + ' ') > -1; })) return false;
    if (st.area > AMIN && +d.area < st.area) return false;
    return true;
  }
  function sortRows() {
    var key = st.sort;
    rows.sort(function (a, b) {
      var A = a.dataset, B = b.dataset;
      if (key === 'area-asc') return A.area - B.area;
      if (key === 'area-desc') return B.area - A.area;
      if (key === 'floor') return A.floor.localeCompare(B.floor) || A.b.localeCompare(B.b) || A.n - B.n;
      if (key === 'out-desc') { var ua = units[A.u] || {}, ub = units[B.u] || {}; return ((ub.terrace || 0) + (ub.loggia || 0)) - ((ua.terrace || 0) + (ua.loggia || 0)); }
      return A.b.localeCompare(B.b) || A.n - B.n;
    });
    var frag = document.createDocumentFragment(); rows.forEach(function (r) { frag.appendChild(r); }); list.appendChild(frag);
  }
  function plural(n) { return n === 1 ? 'byt' : n > 1 && n < 5 ? 'byty' : 'bytů'; }
  function apply() {
    var n = 0;
    rows.forEach(function (r) { var ok = matchData(r.dataset); r.classList.toggle('is-hidden', !ok); if (ok) n++; });
    sortRows();
    $('[data-count]').textContent = n; $('[data-count-l]').textContent = plural(n);
    $('[data-empty]').hidden = n > 0;
    var scope = $('[data-scope]');
    if (st.ents.length) { scope.hidden = false; scope.innerHTML = 'Vybráno: ' + st.ents.map(function (e) { return BD[e] + ' · vchod ' + e; }).join(', ') + ' <button type="button" data-ent-clear>celý areál</button>'; }
    else scope.hidden = true;
    $('[data-ent-clear]').hidden = !st.ents.length;
    var fc = st.ents.length + st.layouts.length + st.floors.length + st.out.length + (st.area > AMIN ? 1 : 0);
    var fcn = $('[data-fcount]'); fcn.textContent = fc || ''; fcn.dataset.n = fc;
    $$('[data-reset]').forEach(function (b) { if (b.closest('[data-empty]')) return; b.hidden = !fc; });
    // plán: vybrané vchody
    $$('.kc-ent[data-ent]').forEach(function (g) { var e = +g.dataset.ent; g.classList.toggle('is-hl', st.ents.indexOf(e) > -1); g.classList.toggle('is-dim', !!st.ents.length && st.ents.indexOf(e) < 0); });
    $$('.umx__eh, .umx__cell').forEach(function (c) { c.classList.toggle('is-dim', !!st.ents.length && st.ents.indexOf(+c.dataset.ent) < 0); });
    $$('.umx__eh').forEach(function (c) { c.setAttribute('aria-pressed', String(st.ents.indexOf(+c.dataset.ent) > -1)); });
    // matice: zašednout byty mimo ostatní filtry
    $$('.umx__u[data-unit]').forEach(function (b) { var r = rowById[b.dataset.unit]; b.classList.toggle('is-filtered', !!r && !matchData(r.dataset, true)); });
    $$('[data-f-ent]').forEach(function (b) { b.setAttribute('aria-pressed', String(st.ents.indexOf(+b.dataset.fEnt) > -1)); });
    toURL();
  }

  function toggleArr(arr, v) { var i = arr.indexOf(v); if (i > -1) arr.splice(i, 1); else arr.push(v); }
  function setEnt(e, only) { if (only) st.ents = st.ents.length === 1 && st.ents[0] === e ? [] : [e]; else toggleArr(st.ents, e); apply(); }

  /* ---------- kliky */
  root.addEventListener('click', function (e) {
    var g = e.target.closest('.kc-ent[data-ent]'); if (g) { setEnt(+g.dataset.ent, true); return; }
    var eh = e.target.closest('.umx__eh'); if (eh) { setEnt(+eh.dataset.ent, true); return; }
    var u = e.target.closest('.umx__u[data-unit]'); if (u) { preview(u.dataset.unit); return; }
    var fe = e.target.closest('[data-f-ent]'); if (fe) { setEnt(+fe.dataset.fEnt); return; }
    if (e.target.closest('[data-ent-clear]')) { st.ents = []; apply(); }
    if (e.target.closest('[data-reset]')) reset();
    if (e.target.closest('[data-filters-open]')) openFilters(true);
    if (e.target.closest('[data-filters-done]')) openFilters(false);
    if (e.target.closest('[data-preview-close]')) window.SUSheet.close();
  });
  root.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target.closest('.kc-ent[data-ent]'); if (!t) return; e.preventDefault(); setEnt(+t.dataset.ent, true);
  });

  /* ---------- tooltip (myš) nad vchodem / bytem */
  var tip = document.createElement('div'); tip.className = 'ftip'; document.body.appendChild(tip);
  function entTip(e) {
    var rs = rows.filter(function (r) { return +r.dataset.e === e; });
    var lay = {}; rs.forEach(function (r) { lay[r.dataset.layout] = (lay[r.dataset.layout] || 0) + 1; });
    return '<b>' + BD[e] + ' · vchod ' + e + '</b><div class="ftip__row"><span>Bytů</span><b>' + rs.length + '</b></div><div class="ftip__row"><span>' + Object.keys(lay).sort().map(function (k) { return k + ' (' + lay[k] + ')'; }).join(', ') + '</span></div>';
  }
  root.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    var g = e.target.closest('.kc-ent[data-ent], .umx__u[data-unit]'); if (!g) return;
    if (g.dataset.ent && !g.dataset.unit) tip.innerHTML = entTip(+g.dataset.ent);
    else { var u = units[g.dataset.unit]; if (!u) return; tip.innerHTML = '<b>' + u.label + ' · ' + u.b + '</b><div class="ftip__row"><span>' + u.layout + ' · ' + F.m2(u.area) + '</span><span class="badge badge--' + cur(u) + '">' + STATUS[cur(u)] + '</span></div><div class="ftip__row"><span>' + FL[u.floor] + ' · vchod ' + u.e + '</span><span>' + (u.terrace ? 'terasa ' + F.m2(u.terrace) : 'lodžie ' + F.m2(u.loggia)) + '</span></div>'; var rr = rowById[u.id]; if (rr) rr.classList.add('is-active'); }
    tip.classList.add('is-on');
  });
  root.addEventListener('pointermove', function (e) { if (tip.classList.contains('is-on')) { tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; } });
  root.addEventListener('pointerout', function (e) {
    var g = e.target.closest('.kc-ent[data-ent], .umx__u[data-unit]'); if (!g) return;
    tip.classList.remove('is-on'); if (g.dataset.unit && rowById[g.dataset.unit]) rowById[g.dataset.unit].classList.remove('is-active');
  });
  list.addEventListener('pointerover', function (e) { var r = e.target.closest('.urow'); if (!r) return; var b = $('.umx__u[data-unit="' + r.dataset.u + '"]'); if (b) b.classList.add('is-active'); var g = $('.kc-ent[data-ent="' + r.dataset.e + '"]'); if (g) g.classList.add('is-active'); });
  list.addEventListener('pointerout', function (e) { var r = e.target.closest('.urow'); if (!r) return; $$('.is-active', $('.kc-sel__visual')).forEach(function (x) { x.classList.remove('is-active'); }); });

  /* ---------- ukázka barevných stavů (jen vizuální demo, data se nemění) */
  var DEMO = ['volne', 'volne', 'volne', 'rezervovano', 'volne', 'prodano', 'volne', 'rezervovano'];
  function cur(u) { return st.demo ? DEMO[(u.n * 7 + u.e * 3) % DEMO.length] : u.status; }
  function paintDemo() {
    root.classList.toggle('is-demo', st.demo);
    $$('.umx__u[data-unit]').forEach(function (b) { var u = units[b.dataset.unit]; if (!u) return; b.className = b.className.replace(/\bst-\S+/, 'st-' + cur(u)); });
    rows.forEach(function (r) { var u = units[r.dataset.u]; if (!u) return; var s = cur(u); r.className = r.className.replace(/\bst-\S+/, 'st-' + s); var bd = r.querySelector('.badge'); bd.className = 'badge badge--' + s; bd.textContent = STATUS[s]; });
  }
  var demo = $('[data-demo]'); if (demo) demo.addEventListener('change', function () { st.demo = demo.checked; paintDemo(); window.SUToast(st.demo ? 'Ukázka stavů – neodpovídá skutečnému prodeji' : 'Zobrazen skutečný stav: před zahájením prodeje'); });

  /* ---------- náhled bytu (side sheet / bottom sheet) */
  var pv = $('[data-preview]'), pvBody = $('[data-preview-body]');
  function kv(l, v) { return '<div><dt>' + l + '</dt><dd>' + (v || '—') + '</dd></div>'; }
  function preview(id) {
    var u = units[id]; if (!u) return;
    var href = base + 'nabidka/' + u.slug + '/', s = cur(u);
    var outd = [u.terrace ? 'terasa se zahradou ' + F.m2(u.terrace) : '', u.loggia ? 'lodžie ' + F.m2(u.loggia) : ''].filter(Boolean).join(' + ');
    pvBody.innerHTML = '<div class="upv__top"><div><p class="eyebrow">' + u.b + ' · vchod ' + u.e + ' · ' + FL[u.floor] + '</p><h2 class="h2" style="margin-top:.5rem">' + u.label + ' <span style="color:var(--brand)">' + u.layout + '</span></h2></div><button class="upv__close" type="button" aria-label="Zavřít" data-preview-close><svg class="i"><use href="' + base + 'img/icons.svg#close"/></svg></button></div>'
      + '<div style="display:flex;justify-content:space-between;align-items:center;gap:1rem"><span class="badge badge--' + s + '">' + STATUS[s] + '</span><span class="price price--tba">Cena s ceníkem</span></div>'
      + '<a class="upv__plan" href="' + href + '"><img src="' + base + u.plan + '" alt="Půdorys ' + u.label + ' ' + u.b + '"></a>'
      + '<dl class="upv__kv">' + kv('Podlahová plocha', F.m2(u.area)) + kv('Venkovní prostor', outd) + kv('Sklep', u.cellar ? 'č. ' + u.cellarNo + ' · ' + F.m2(u.cellar) : '') + kv('Garážové stání', u.parkingNo ? 'č. ' + u.parkingNo : '') + '</dl>'
      + '<div class="upv__act"><a class="btn" href="' + href + '">Detail bytu <svg class="i i--arrow"><use href="' + base + 'img/icons.svg#arrow"/></svg></a><button class="iconbtn" type="button" data-fav="' + u.id + '" aria-label="Oblíbené"><svg class="i"><use href="' + base + 'img/icons.svg#heart"/></svg></button><button class="iconbtn" type="button" data-cmp="' + u.id + '" aria-label="Porovnat"><svg class="i"><use href="' + base + 'img/icons.svg#compare"/></svg></button></div>';
    window.SUSheet.open(pv);
    document.dispatchEvent(new Event('su:rendered'));
    $$('.umx__u.is-sel').forEach(function (b) { b.classList.remove('is-sel'); });
    var b = $('.umx__u[data-unit="' + id + '"]'); if (b) b.classList.add('is-sel');
  }
  document.addEventListener('su:sheetclose', function () { $$('.umx__u.is-sel').forEach(function (b) { b.classList.remove('is-sel'); }); });

  /* ---------- filtry */
  $$('[data-f-layout]').forEach(function (b) { b.addEventListener('click', function () { toggleArr(st.layouts, b.dataset.fLayout); b.setAttribute('aria-pressed', String(st.layouts.indexOf(b.dataset.fLayout) > -1)); apply(); }); });
  $$('[data-f-floor]').forEach(function (b) { b.addEventListener('click', function () { toggleArr(st.floors, b.dataset.fFloor); b.setAttribute('aria-pressed', String(st.floors.indexOf(b.dataset.fFloor) > -1)); apply(); }); });
  $$('[data-f-out]').forEach(function (b) { b.addEventListener('click', function () { toggleArr(st.out, b.dataset.fOut); b.setAttribute('aria-pressed', String(st.out.indexOf(b.dataset.fOut) > -1)); apply(); }); });
  var so = $('[data-sort]');
  fa.addEventListener('input', function () { st.area = +fa.value; $('[data-out-area]').textContent = fa.value; apply(); });
  so.addEventListener('change', function () { st.sort = so.value; apply(); });
  function reset() {
    st.ents = []; st.layouts = []; st.floors = []; st.out = []; st.area = AMIN;
    $$('[data-f-layout],[data-f-floor],[data-f-out]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    fa.value = AMIN; $('[data-out-area]').textContent = AMIN; apply();
  }
  var fpanel = $('[data-filters]');
  var done = document.createElement('button'); done.type = 'button'; done.className = 'btn btn--lg fdone'; done.setAttribute('data-filters-done', ''); done.textContent = 'Zobrazit výsledky'; fpanel.appendChild(done);
  function openFilters(on) { fpanel.classList.toggle('is-open', on); document.querySelector('[data-scrim]').classList.toggle('is-on', on); if (on) done.textContent = 'Zobrazit ' + $('[data-count]').textContent + ' ' + $('[data-count-l]').textContent; }
  document.querySelector('[data-scrim]').addEventListener('click', function () { openFilters(false); });
  root.addEventListener('click', function (e) { if (e.target.closest('[data-filters] .chip')) setTimeout(function () { done.textContent = 'Zobrazit ' + $('[data-count]').textContent + ' ' + $('[data-count-l]').textContent; }); });

  /* ---------- init */
  fromURL();
  st.layouts.forEach(function (l) { var b = $('[data-f-layout="' + l + '"]'); if (b) b.setAttribute('aria-pressed', 'true'); });
  st.floors.forEach(function (l) { var b = $('[data-f-floor="' + l + '"]'); if (b) b.setAttribute('aria-pressed', 'true'); });
  window.SUStore.units().then(function (us) { us.forEach(function (u) { units[u.id] = u; }); });
  apply();
})();
