/* Financování – orientační rozpočet splátek z kupní ceny (jen procenta z Postupu financování) */
(function () {
  var inp = document.querySelector('[data-paycalc-in]'); if (!inp) return;
  var F = window.SUfmt;
  function calc() {
    var v = +inp.value.replace(/\D/g, '');
    document.querySelectorAll('[data-pct]').forEach(function (el) { el.textContent = v ? F.czk(Math.round(v * el.dataset.pct / 100)) : ''; });
  }
  inp.addEventListener('input', function () {
    var digits = inp.value.replace(/\D/g, '');
    inp.value = digits ? new Intl.NumberFormat('cs-CZ').format(+digits) : '';
    calc();
  });
  calc();
})();
/* Hypoteční kalkulačka – anuitní splátka; sazbu zadává uživatel (žádná výchozí nabídka banky). */
(function () {
  var root = document.querySelector('[data-mcalc]'); if (!root) return;
  var q = function (k) { return root.querySelector('[data-mc="' + k + '"]'); };
  var out = root.querySelector('[data-mc-out]'), nf = new Intl.NumberFormat('cs-CZ');
  function calc() {
    var P = +q('amount').value.replace(/\D/g, ''), r = parseFloat(q('rate').value.replace(',', '.')) / 100 / 12, n = +q('years').value * 12;
    if (!P || !(r >= 0) || isNaN(r)) { out.textContent = '—'; return; }
    var m = r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
    out.textContent = nf.format(Math.round(m)) + ' Kč';
  }
  q('amount').addEventListener('input', function () { var d = q('amount').value.replace(/\D/g, ''); q('amount').value = d ? nf.format(+d) : ''; calc(); });
  q('rate').addEventListener('input', calc); q('years').addEventListener('change', calc);
})();
