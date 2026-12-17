// CMS bloky prodeje: SitePlan, UnitMatrix (dům → vchod → patro), UnitSelector, UnitRow, SelectorTeaser, UnitDetail (šablona)
import { html, raw, url, icon, viz, text, m2, num, gap, esc } from '../lib/util.mjs';
import { STATUS, BUILDINGS, FLOORS, outdoorTotal } from '../lib/content.mjs';

export const FLOOR_LABEL = { '1.PP': '1. PP', '1.NP': '1. NP', '2.NP': '2. NP', '3.NP': '3. NP' };
export const outdoorText = (u) => {
  const a = u.areas; const out = [];
  if (a.terrace) out.push(`terasa se zahradou ${num(a.terrace)} m²`);
  if (a.loggia) out.push(`lodžie ${num(a.loggia)} m²`);
  return out.join(' + ');
};
const roomName = (n) => { const s = n.toLowerCase().replace(/(^|[^a-zá-ž])wc(?![a-zá-ž])/g, '$1WC').replace(/\bkk\b/, 'KK'); return s.charAt(0).toUpperCase() + s.slice(1); };
export const priceHtml = (u, cls = '') => u.status === 'prodano'
  ? html`<span class="price price--sold ${cls}">Prodáno</span>`
  : u.price ? html`<span class="price ${cls}">${u.price}</span>` : html`<span class="price price--tba ${cls}">Cena s ceníkem</span>`;
export const badge = (u) => html`<span class="badge badge--${u.status}">${STATUS[u.status] || '—'}</span>`;
const where = (u) => `${u.building} · vchod ${u.entrance} · ${FLOOR_LABEL[u.floor]}`;

/* ---------------------------------------------------------------- SitePlan (vektor ze schématu klienta) */
export function sitePlanSvg(c, { highlight = null, interactive = true, cls = '', wide = false } = {}) {
  const sp = c.siteplan; const [x, y, w, h] = sp.viewBox;
  const vb = wide && sp.viewBoxWide ? sp.viewBoxWide : sp.viewBox;
  return html`<svg class="splan kc-splan ${cls}" viewBox="${vb.join(' ')}" role="img" aria-label="Schéma areálu K Cihelnám se šesti vstupy">
    <g class="kc-splan__base">${sp.base.map((b) => html`<path d="${b.d}" fill="${b.fill || 'none'}" stroke="${b.stroke || 'none'}" stroke-width="${b.w || 0}"/>`)}</g>
    ${sp.entrances.map((e) => {
      const s = c.stats[e.id];
      const [x0, y0, x1, y1] = e.bbox; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const attrs = interactive ? raw(`tabindex="0" role="button" data-ent="${e.entrance}" aria-label="${esc(`Vchod ${e.entrance}, ${BUILDINGS[e.building].name}: ${s.total} bytů`)}"`) : raw(`data-ent="${e.entrance}"`);
      return html`<g class="kc-ent${highlight === e.entrance ? ' is-hl' : ''}${highlight && highlight !== e.entrance ? ' is-dim' : ''}" ${attrs}>
        <path d="${e.d}"/>
        <text x="${cx}" y="${cy + 5}" class="kc-ent__n">${e.entrance}</text>
      </g>`;
    })}
    ${sp.labels.map((l) => html`<text class="splan__street" x="${l.x}" y="${l.y}" transform="rotate(${l.rotate} ${l.x} ${l.y})">${l.text}</text>`)}
    <g class="splan__north" transform="translate(${x + w - 22} ${y + h - 26})"><circle r="11"/><path d="M0 -9 L3 2 L0 -1 L-3 2Z"/><text y="-14">S</text></g>
  </svg>`;
}

/* ---------------------------------------------------------------- UnitMatrix – přehled 70 bytů: vchody × patra */
export function unitMatrix(c, { highlight = null, compact = false } = {}) {
  const ents = [1, 2, 3, 4, 5, 6];
  return html`<div class="umx${compact ? ' umx--compact' : ''}" data-umx>
    <div class="umx__grid" style="--cols:${ents.length}">
      <span class="umx__corner"></span>
      ${Object.entries(BUILDINGS).map(([b, B]) => html`<span class="umx__bd" style="grid-column:span ${B.entrances.length}">${B.name}</span>`)}
      <span class="umx__corner"></span>
      ${ents.map((e) => html`<button type="button" class="umx__eh" data-ent="${e}">Vchod ${e}<small>${c.stats[`V${e}`].total} bytů</small></button>`)}
      ${[...FLOORS].reverse().map((f) => html`<span class="umx__fl">${FLOOR_LABEL[f]}</span>
        ${ents.map((e) => html`<div class="umx__cell" data-ent="${e}" data-floor="${f}">
          ${c.units.filter((u) => u.entrance === e && u.floor === f).map((u) => html`<button type="button" class="umx__u st-${u.status}${highlight === u.id ? ' is-hl' : ''}" data-unit="${u.id}" data-layout="${u.layout}" title="${u.label} · ${u.layout} · ${num(u.areas.floor)} m²">
            <b>${String(u.number).padStart(2, '0')}</b><span>${u.layout}</span>${compact ? '' : html`<small>${num(u.areas.floor)}</small>`}${u.areas.terrace ? html`<i class="umx__g" aria-hidden="true"></i>` : ''}
          </button>`)}
        </div>`)}`)}
    </div>
  </div>`;
}

/* ---------------------------------------------------------------- UnitRow (karta jednotky) */
export function UnitRow(u) {
  const outd = outdoorText(u);
  const flags = [u.areas.terrace ? 'terasa' : '', u.areas.loggia ? 'lodzie' : ''].filter(Boolean).join(' ');
  return html`<article class="urow st-${u.status}" data-u="${u.id}" data-type="byt" data-b="${u.building}" data-e="${u.entrance}" data-floor="${u.floor}" data-layout="${u.layout}" data-status="${u.status}" data-area="${u.areas.floor}" data-price="${u.price || ''}" data-out="${flags}" data-n="${u.number}">
    <a class="urow__plan" href="${url(`nabidka/${u.slug}/`)}" tabindex="-1" aria-hidden="true"><img src="${url(u.media.plan.replace('plans/', 'plans-thumb/'))}" alt="" loading="lazy" decoding="async"></a>
    <div class="urow__id">
      <a class="urow__title" href="${url(`nabidka/${u.slug}/`)}"><span class="urow__type">Byt</span> č. ${String(u.number).padStart(2, '0')} <small>${u.building} · vchod ${u.entrance}</small></a>
      ${badge(u)}
    </div>
    <dl class="urow__kv">
      <div><dt>Dispozice</dt><dd>${u.layout}</dd></div>
      <div><dt>Podlaží</dt><dd>${FLOOR_LABEL[u.floor]}</dd></div>
      <div><dt>Plocha</dt><dd>${m2(u.areas.floor)}</dd></div>
      <div class="urow__out"><dt>Venkovní</dt><dd>${outd || '—'}</dd></div>
    </dl>
    <div class="urow__price">${priceHtml(u)}</div>
    <div class="urow__act">
      <button class="iconbtn" type="button" data-fav="${u.id}" aria-pressed="false" aria-label="Přidat ${u.label} ${u.building} do oblíbených" title="Oblíbené">${icon('heart')}</button>
      <button class="iconbtn" type="button" data-cmp="${u.id}" aria-pressed="false" aria-label="Přidat ${u.label} ${u.building} k porovnání" title="Porovnat">${icon('compare')}</button>
      <a class="iconbtn iconbtn--go" href="${url(`nabidka/${u.slug}/`)}" aria-label="Detail ${u.label} ${u.building}">${icon('arrow')}</a>
    </div>
  </article>`;
}

const legend = () => html`<div class="legend kc-legend">
  <span class="legend__i st-pripravujeme">Před prodejem</span><span class="legend__i st-volne">Volné</span><span class="legend__i st-rezervovano">Rezervováno</span><span class="legend__i st-prodano">Prodáno</span>
</div>`;

/* ---------------------------------------------------------------- UnitSelector */
export function UnitSelector(p, c) {
  const s = c.stats.all;
  return html`<section class="sel kc-sel" data-selector>
  <div class="sel__stage">
    <div class="wrap">
      <div class="kc-sel__notice">${icon('info')}<p><b>Prodej zatím nebyl zahájen.</b> Ceník zveřejníme nejdříve v květnu 2027 – do té doby si můžete prohlédnout všech ${s.total} bytů a nezávazně se registrovat. ${gap('client', 'ceník a stav prodeje')}</p>
        <label class="switch kc-demo"><input type="checkbox" data-demo> <span>Ukázka barevných stavů</span></label></div>
      <div class="kc-sel__visual">
        <div class="kc-sel__plan">
          <div class="sel__vbar"><p class="micro">Situace · vyberte vchod</p><button class="tlink" type="button" data-ent-clear hidden>Celý areál ${icon('close')}</button></div>
          ${sitePlanSvg(c)}
          <p class="sel__hint">${icon('info')} Schéma dle soupisu jednotek (projectstudio8, 10. 12. 2026), není v měřítku.</p>
        </div>
        <div class="kc-sel__mx">
          <div class="sel__vbar"><p class="micro">Domy · vchody · podlaží</p>${legend()}</div>
          ${unitMatrix(c)}
          <p class="sel__hint">${icon('info')} Klikněte na byt pro rychlý náhled. <span class="umx__g umx__g--inline" aria-hidden="true"></span> = terasa se zahradou</p>
        </div>
      </div>
    </div>
  </div>

  <div class="wrap sel__results">
    <div class="sel__filters" data-filters>
      <div class="fgroup">
        <span class="fgroup__l">Dům a vchod</span>
        <div class="fgroup__c">${Object.entries(BUILDINGS).map(([b, B]) => B.entrances.map((e) => html`<button type="button" class="chip" data-f-ent="${e}" aria-pressed="false">${b} · ${e}</button>`))}</div>
      </div>
      <div class="fgroup">
        <span class="fgroup__l">Dispozice</span>
        <div class="fgroup__c">${s.layouts.map((l) => html`<button type="button" class="chip" data-f-layout="${l}" aria-pressed="false">${l} <small>${s.byLayout[l]}</small></button>`)}</div>
      </div>
      <div class="fgroup">
        <span class="fgroup__l">Podlaží</span>
        <div class="fgroup__c">${FLOORS.map((f) => html`<button type="button" class="chip" data-f-floor="${f}" aria-pressed="false">${FLOOR_LABEL[f]}</button>`)}</div>
      </div>
      <div class="fgroup">
        <span class="fgroup__l">Venkovní prostor</span>
        <div class="fgroup__c">${[['terasa', 'Terasa se zahradou'], ['lodzie', 'Lodžie']].map(([k, l]) => html`<button type="button" class="chip" data-f-out="${k}" aria-pressed="false">${l}</button>`)}</div>
      </div>
      <div class="fgroup fgroup--range">
        <label class="fgroup__l" for="f-area">Plocha od <output data-out-area>${Math.floor(s.areaMin)}</output> m²</label>
        <input id="f-area" type="range" min="${Math.floor(s.areaMin)}" max="${Math.ceil(s.areaMax)}" step="1" value="${Math.floor(s.areaMin)}" data-f-area>
      </div>
      <div class="fgroup fgroup--range is-off" title="Ceny budou doplněny s ceníkem">
        <label class="fgroup__l" for="f-price">Cena do <output>po zveřejnění ceníku</output></label>
        <input id="f-price" type="range" min="0" max="1" value="1" disabled>
      </div>
    </div>

    <div class="sel__head">
      <p class="sel__count" aria-live="polite"><b data-count>${c.units.length}</b> <span data-count-l>bytů</span> <span class="sel__scope" data-scope hidden></span></p>
      <div class="sel__tools">
        <button class="btn btn--ink btn--sm sel__ftoggle" type="button" data-filters-open>${icon('filter')} Filtry <span class="tool__n" data-fcount></span></button>
        <button class="tlink sel__reset" type="button" data-reset hidden>Zrušit filtry</button>
        <label class="sel__sort"><span class="sr">Řadit</span>
          <select class="ctrl ctrl--sm" data-sort>
            <option value="default">Řadit: dům a číslo</option>
            <option value="area-asc">Plocha vzestupně</option>
            <option value="area-desc">Plocha sestupně</option>
            <option value="floor">Podlaží</option>
            <option value="out-desc">Venkovní prostor</option>
          </select>
        </label>
      </div>
    </div>

    <div class="ulist" data-list>
      <div class="ulist__head" aria-hidden="true"><span></span><span>Byt</span><span class="ulist__kvh"><span>Dispozice</span><span>Podlaží</span><span>Plocha</span><span>Venkovní prostor</span></span><span>Cena s DPH</span><span></span></div>
      ${c.units.map((u) => UnitRow(u))}
    </div>
    <p class="sel__empty" data-empty hidden>Zadaným filtrům neodpovídá žádný byt. <button class="tlink" type="button" data-reset>Zrušit filtry</button></p>
    <p class="sel__note small muted">Plochy, místnosti a příslušenství dle prodejních listů (projectstudio8, 10. 12. 2026). ${c.unitsMeta.priceNote} ${gap('verify', 'Napojení na živá data prodeje a přenos na ikoplzen.cz')}</p>
  </div>

  <aside class="sheet sheet--side upv" data-preview aria-label="Shrnutí bytu" aria-hidden="true">
    <div class="sheet__grip"></div>
    <div class="upv__in" data-preview-body></div>
  </aside>
</section>`;
}

/* ---------------------------------------------------------------- SelectorTeaser (homepage) */
// souhrn za vchod pro popup nad situací (bytový dům, vchod, počty, dispozice, plochy, podlaží)
function entInfo(c) {
  const out = {};
  for (let e = 1; e <= 6; e++) {
    const s = c.stats[`V${e}`]; const us = c.units.filter((u) => u.entrance === e);
    const b = us[0].building; const floors = [...new Set(us.map((u) => u.floor))].sort();
    out[e] = { b: BUILDINGS[b].name, e, total: s.total, lay: s.layouts.map((l) => [l, s.byLayout[l]]), min: num(s.areaMin), max: num(s.areaMax), garden: s.garden,
      floors: floors.length > 1 ? `${FLOOR_LABEL[floors[0]].replace(' NP', '')}–${FLOOR_LABEL[floors.at(-1)]}` : FLOOR_LABEL[floors[0]], loggia: us.filter((u) => u.areas.loggia).length };
  }
  return out;
}
export function SelectorTeaser(p, c) {
  return html`<section class="sec steaser kc-steaser">
  <div class="wrap steaser__grid">
    <div class="steaser__copy" data-reveal>
      <p class="eyebrow">${p.eyebrow}</p>
      <h2 class="h1 shead__t">${p.title}</h2>
      <p class="muted" style="margin-top:1rem;max-width:44ch">${text(p.lead)}</p>
      <ul class="steaser__list kc-blist">
        ${Object.entries(BUILDINGS).map(([b, B]) => html`<li>
          <a href="${url(`nabidka/?dum=${b}`)}"><span>${B.name}<small>vchody ${B.entrances.join(' a ')}</small></span><span class="kc-blist__lay">${c.stats[b].layouts.join(' · ')}</span><b>${c.stats[b].total} bytů</b>${icon('arrow')}</a></li>`)}
      </ul>
      <a class="btn" href="${url('nabidka/')}">Vybrat jednotku ${icon('arrow', 'i--arrow')}</a>
    </div>
    <div class="kc-steaser__plan" data-ent-link data-ent-info="${JSON.stringify(entInfo(c))}">
      <div class="kc-steaser__map">${sitePlanSvg(c, { cls: 'kc-splan--teaser', wide: true })}</div>
      <div class="kc-steaser__ents">${[1, 2, 3, 4, 5, 6].map((e) => html`<a href="${url(`nabidka/?vchod=${e}`)}" data-ent-btn="${e}"><b>${e}</b><span>${c.stats[`V${e}`].total} bytů</span></a>`)}</div>
      <div class="kc-etip" role="tooltip" aria-hidden="true" data-etip></div>
    </div>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- UnitDetail (šablona) */
export function UnitDetail(u, c) {
  const a = u.areas;
  const similar = c.units.filter((x) => x.id !== u.id && x.layout === u.layout)
    .sort((p, q) => Math.abs(p.areas.floor - u.areas.floor) - Math.abs(q.areas.floor - u.areas.floor) || (p.entrance === u.entrance ? -1 : 1)).slice(0, 3);
  const rows = [
    ['Podlahová plocha', m2(a.floor), 'součet ploch místností a svislých konstrukcí (NV 366/2013 Sb.)'],
    ['Plocha místností', m2(a.rooms)], ['Svislé konstrukce', m2(a.structures)],
    ...u.outdoor.map((o) => [o.name.charAt(0) + o.name.slice(1).toLowerCase().replace('terasa', 'terasa'), m2(o.area), o.name.startsWith('TERASA') ? 'v 1. NP včetně zahrady – vymezení dlážděné části a zahrady k ověření' : null]),
    ['Sklepní kóje', u.cellar ? `č. ${u.cellar.no} · ${m2(u.cellar.area)}` : null],
    ['Garážové stání (1. PP)', u.parking ? `č. ${u.parking.no}` : null, 'přiřazení dle prodejního listu'],
    ['Dům / vchod', `${BUILDINGS[u.building].name} · vchod ${u.entrance}`], ['Podlaží', FLOOR_LABEL[u.floor]],
  ];
  return html`<section class="ud" data-unit-detail="${u.id}">
  <div class="wrap">
    <ol class="crumbs"><li><a href="${url('')}">Úvod</a></li><li><a href="${url('nabidka/')}">Nabídka bytů</a></li><li><a href="${url(`nabidka/?vchod=${u.entrance}`)}">${u.building} · vchod ${u.entrance}</a></li><li>${u.label}</li></ol>
    <div class="ud__grid">
      <div class="ud__media">
        <div class="ud__tabs" role="tablist" data-ud-tabs>
          <button type="button" role="tab" aria-selected="true" data-ud-tab="plan">Půdorys</button>
          <button type="button" role="tab" aria-selected="false" data-ud-tab="pos">Umístění v domě</button>
          <button type="button" role="tab" aria-selected="false" data-ud-tab="sheet">Prodejní list</button>
        </div>
        <div class="ud__panel" data-ud-panel="plan">
          <button class="ud__zoom zoomable" type="button" data-lightbox="${url(u.media.plan)}" data-caption="${u.label} ${u.building} – půdorys (výřez z prodejního listu)"><img src="${url(u.media.plan)}" alt="Půdorys – ${u.label} ${u.building}" decoding="async"><span>${icon('zoom')} Zvětšit</span></button>
          <p class="ud__cap">Výřez z prodejního listu. Plná čára = standardní součást dodávky, čárkovaně = není součástí dodávky / nadstandard. Vybavení je ilustrační.</p>
        </div>
        <div class="ud__panel" data-ud-panel="pos" hidden>
          <div class="ud__posgrid">
            <div class="ud__pos">${sitePlanSvg(c, { highlight: u.entrance, interactive: false })}<p class="ud__cap">Vchod ${u.entrance} v areálu</p></div>
            <div class="ud__pos">${unitMatrix(c, { highlight: u.id, compact: true })}<p class="ud__cap">Poloha bytu v domě · ${where(u)}</p></div>
          </div>
          <button class="ud__zoom zoomable" type="button" data-lightbox="${url(u.media.sheet2)}" data-caption="${u.label} ${u.building} – umístění na podlaží, garáž a sklep"><img src="${url(u.media.sheet2)}" alt="Umístění bytu na podlaží, garážového stání a sklepa" loading="lazy"><span>${icon('zoom')} Podlaží, garáž a sklep (2. strana listu)</span></button>
        </div>
        <div class="ud__panel" data-ud-panel="sheet" hidden>
          <button class="ud__zoom zoomable" type="button" data-lightbox="${url(u.media.sheet)}" data-caption="${u.label} ${u.building} – prodejní list"><img src="${url(u.media.sheet)}" alt="Prodejní list – ${u.label} ${u.building}" loading="lazy"><span>${icon('zoom')} Zvětšit</span></button>
        </div>
      </div>

      <aside class="ud__panelR">
        <div class="ud__sum">
          <div class="ud__sumtop"><p class="eyebrow">${where(u)}</p>${badge(u)}</div>
          <h1 class="h1 ud__title">${u.label}<span>${u.layout}</span></h1>
          <div class="ud__price">${priceHtml(u, 'price--lg')}<small>Ceník zveřejníme nejdříve v květnu 2027. ${gap('client', 'cena')}</small></div>
          <dl class="ud__keys">
            <div><dt>Podlahová plocha</dt><dd>${m2(a.floor)}</dd></div>
            <div><dt>Venkovní prostor</dt><dd>${outdoorTotal(u) ? m2(outdoorTotal(u)) : '—'}</dd></div>
            <div><dt>Sklep</dt><dd>${u.cellar ? m2(u.cellar.area) : '—'}</dd></div>
            <div><dt>Orientace</dt><dd>${gap('missing', 'světové strany')}</dd></div>
          </dl>
          <div class="ud__cta">
            <a class="btn btn--block btn--lg" href="#poptavka">Mám zájem o tento byt ${icon('arrow', 'i--arrow')}</a>
            <div class="ud__cta2">
              <button class="btn btn--ink btn--sm" type="button" data-fav="${u.id}" aria-pressed="false">${icon('heart')} <span data-fav-label>Uložit</span></button>
              <button class="btn btn--ink btn--sm" type="button" data-cmp="${u.id}" aria-pressed="false">${icon('compare')} <span data-cmp-label>Porovnat</span></button>
              <button class="btn btn--ink btn--sm" type="button" data-share>${icon('share')} Sdílet</button>
            </div>
          </div>
          <ul class="ud__docs">
            <li><a href="${url(u.media.sheetPdf)}" target="_blank" rel="noopener">${icon('download')} Prodejní list (PDF, 10. 12. 2026)</a></li>
          </ul>
          <div class="ud__verify">
            <p>${gap('verify', 'Garážové stání: zda je součástí ceny, potvrdí klient s ceníkem')}</p>
            ${u.verify.map((v) => html`<p>${gap('verify')} ${v}</p>`)}
          </div>
        </div>
      </aside>
    </div>
  </div>
</section>

<section class="sec sec--tight ud__params">
  <div class="wrap ud__pgrid">
    <div>
      <h2 class="h3">Parametry</h2>
      <dl class="ptable">${rows.filter(Boolean).map(([k, v, note]) => html`<div><dt>${k}</dt><dd>${v ?? gap('missing')}${note ? html`<small>${note}</small>` : ''}</dd></div>`)}</dl>
    </div>
    <div>
      <h2 class="h3">Místnosti</h2>
      <dl class="ptable ptable--rooms">${u.rooms.map((r) => html`<div><dt>${roomName(r.name)}</dt><dd>${m2(r.area)}</dd></div>`)}</dl>
      <p class="small muted" style="margin-top:1rem">Plochy dle prodejního listu. Uvedené údaje jsou pouze orientační a developer si vyhrazuje právo na změny.</p>
    </div>
  </div>
</section>

<section class="sec sec--paper2 ud__about">
  <div class="wrap ud__agrid">
    <div>${viz(u.floor === '1.NP' ? 'kc-0023' : 'kc-0044', u.floor === '1.NP' ? 'Vnitroblok s herní plochou' : 'Výhled z lodžie do vnitrobloku', { cls: 'ratio-43', sizes: '(min-width: 900px) 45vw, 100vw' })}</div>
    <div>
      <p class="eyebrow">Co k bytu patří navíc</p>
      <h2 class="h2 shead__t">Váš domov nekončí za dveřmi</h2>
      <ul class="ticks ticks--2" style="margin-top:1.25rem">
        <li>zelený vnitroblok s lavičkami a herní plochou</li>
        <li>společná pobytová terasa na střeše vchodu ${u.entrance}</li>
        <li>osobní výtah, max. 4 byty na patře</li>
        <li>parkování v suterénu</li>
      </ul>
      <p class="kc-verify" style="margin-top:1rem">${gap('verify', 'Režim užívání střešní terasy – společný prostor, ne soukromá terasa bytu')}</p>
      <a class="tlink" style="margin-top:1.25rem" href="${url('projekt/')}">O projektu ${icon('arrow')}</a>
    </div>
  </div>
</section>

<section class="sec sec--tight">
  <div class="wrap ud__fgrid">
    <div>
      <p class="eyebrow">Standardy</p>
      <h2 class="h2 shead__t">Vybavení bytu</h2>
      <p style="margin-top:1rem">Standardy vybavení (podlahy, koupelny, dveře, elektro) doplníme po dodání finální specifikace. ${gap('client', 'standardy')}</p>
      <a class="tlink" style="margin-top:1rem" href="${url('standardy/')}">Co už víme ${icon('arrow')}</a>
    </div>
    <div>
      <p class="eyebrow">Financování</p>
      <h2 class="h2 shead__t">Jak probíhá koupě</h2>
      <p style="margin-top:1rem">Rezervace, smlouva o budoucí kupní smlouvě se splátkami podle postupu výstavby a kupní smlouva po kolaudaci.</p>
      <a class="tlink" style="margin-top:1rem" href="${url('financovani/')}">Postup a hypoteční kalkulačka ${icon('arrow')}</a>
    </div>
  </div>
</section>

${similar.length ? html`<section class="sec sec--tight sec--paper2">
  <div class="wrap">
    <div class="shead"><div><p class="eyebrow">Mohlo by vás zajímat</p><h2 class="h2 shead__t">Podobné byty ${u.layout}</h2></div></div>
    <div class="ulist ulist--plain">${similar.map((x) => UnitRow(x))}</div>
  </div>
</section>` : ''}`;
}
