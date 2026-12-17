// CMS bloky: Gallery, StandardsTeaser, StandardsPending, LocationTeaser, LocationFull,
// FinancingSteps (+ hypoteční kalkulačka), Developer, NewsList, NewsDetail, Downloads
import { html, raw, url, icon, viz, text, gap } from '../lib/util.mjs';
import { sitePlanSvg } from './units.mjs';

const IKO_SVG = (bg, fg, cls = '') => raw(`<svg class="${cls}" viewBox="0 0 120.47 56.69" role="img" aria-label="IKO"><rect width="120.47" height="56.69" fill="${bg}"/><path fill="${fg}" d="M12.9,46.6h12.65V10.1h-12.65v36.5ZM35.9,10.1v36.5h12.25V10.1h-12.25ZM58.52,10.1l-10.37,18.25,10.37,18.25h13.2l-10.37-18.25,10.37-18.25h-13.2ZM92.07,9.18c-10.58,0-19.16,8.58-19.16,19.16s8.58,19.16,19.16,19.16,19.16-8.58,19.16-19.16-8.58-19.16-19.16-19.16ZM92.07,36.46c-4.47,0-8.11-3.64-8.11-8.11s3.64-8.11,8.11-8.11,8.11,3.64,8.11,8.11-3.64,8.11-8.11,8.11Z"/></svg>`);

/* ---------------------------------------------------------------- Gallery */
export function Gallery(p, c) {
  const G = c.gallery;
  const items = p.ids ? p.ids.map((id) => G.items.find((g) => g.id === id)).filter(Boolean) : G.items;
  return html`<section class="sec${p.paper ? ' sec--paper2' : ''} gal" id="galerie">
  <div class="wrap">
    <div class="shead"><div><p class="eyebrow">${p.eyebrow}</p><h2 class="h1 shead__t">${p.title}</h2></div>
      ${p.filters ? html`<div class="gal__f shead__a" role="group" aria-label="Filtr galerie">
        ${G.filters.filter(([k]) => k === 'vse' || items.some((g) => g.tags.includes(k))).map(([k, l], i) => html`<button type="button" class="chip" data-gal-f="${k}" aria-pressed="${i === 0}">${l}</button>`)}
      </div>` : ''}</div>
    <div class="gal__grid gal__grid--${p.layout || 'mosaic'}" data-gallery>
      ${items.map((g, i) => html`<button type="button" class="gal__i" data-tags="${g.tags.join(' ')}" data-lightbox="${url(`media/viz/${g.id}-2400.webp`)}" data-caption="${g.alt} – vizualizace${g.note ? ` (${g.note})` : ''}" data-group="viz" data-reveal>
        ${viz(g.id, g.alt, { sizes: i % 5 === 0 ? '(min-width: 900px) 66vw, 100vw' : '(min-width: 900px) 33vw, 50vw' })}
        ${g.note ? html`<span class="gal__note">${g.note}</span>` : ''}
      </button>`)}
    </div>
    ${p.more ? html`<a class="tlink" style="margin-top:2rem" href="${url(p.more)}">Všechny vizualizace ${icon('arrow')}</a>` : ''}
  </div>
</section>`;
}

/* ---------------------------------------------------------------- Standards */
export function StandardsTeaser(p, c) {
  const S = c.standards;
  return html`<section class="sec stdt kc-stdt">
  <div class="wrap">
    <div class="shead"><div><p class="eyebrow">${p.eyebrow}</p><h2 class="h1 shead__t">${p.title}</h2></div>
      <a class="tlink shead__a" href="${url('standardy/')}">Standardy ${icon('arrow')}</a>
      <p class="shead__p">${text(p.lead)}</p></div>
    <div class="kc-stdt__grid">
      ${S.known.slice(0, 4).map((k) => html`<div class="kc-stdt__i" data-reveal>${icon(k.icon)}<b>${k.title}</b><span class="small muted">${k.lines[0]}</span></div>`)}
      <div class="kc-stdt__i kc-stdt__i--gap" data-reveal>${icon('info')}<b>Podlahy, koupelny, dveře, elektro</b><span>${gap('client', 'finální standardy')}</span></div>
    </div>
  </div>
</section>`;
}

export function StandardsPending(p, c) {
  const S = c.standards;
  return html`<section class="sec kc-std">
  <div class="wrap">
    <div class="gap-box kc-std__banner" data-gap><b>Standardy vybavení připravujeme</b><span>Finální specifikaci materiálů a vybavení dodá klient. Stránka je připravená na stejný průzkumník standardů jako u Rezidence Slovanské údolí (sada → kategorie → položka s fotografií, výrobcem a PDF).</span><span>${gap('client', 'standardy + katalog vybavení (PDF)')}</span></div>
    <div class="shead" style="margin-top:clamp(2.5rem,2rem + 2vw,4rem)"><div><p class="eyebrow">Co už víme</p><h2 class="h1 shead__t">Technologie a vybavení domu</h2></div>
      <p class="shead__p">Dle projektové dokumentace (marketingový podklad klienta, kap. 12). Vše bude potvrzeno finálními standardy.</p></div>
    <div class="kc-std__grid">
      ${S.known.map((k) => html`<article class="kc-std__c" data-reveal>
        <header>${icon(k.icon)}<h3 class="h4">${k.title}</h3></header>
        <ul class="ticks">${k.lines.map((l) => html`<li>${text(l)}</li>`)}</ul>
        ${k.verify ? html`<p>${gap('verify', k.verify)}</p>` : ''}
      </article>`)}
    </div>
    <h2 class="h3" style="margin-top:clamp(2.5rem,2rem + 2vw,4rem)">Doplníme po dodání standardů</h2>
    <div class="kc-std__pend">
      ${S.pending.map((k) => html`<div class="kc-std__p" data-gap>${icon(k.icon)}<span>${k.title}</span>${gap('client')}</div>`)}
    </div>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- Location */
const LOC_ICON = { doprava: 'tram', skoly: 'school', zdravi: 'health', sport: 'sport', obchody: 'cart', priroda: 'tree' };

export function LocationTeaser(p, c) {
  const L = c.location;
  return html`<section class="sec sec--night loct">
  <div class="wrap loct__grid">
    <div class="loct__copy" data-reveal>
      <p class="eyebrow">${p.eyebrow}</p>
      <h2 class="h1 shead__t">${p.title}</h2>
      <p class="lead" style="margin-top:1.25rem">${text(L.lead)}</p>
      <ul class="loct__cats">${L.categories.filter((x) => x.items.length).map((cat) => html`<li>${icon(LOC_ICON[cat.id])}<span><b>${cat.title}</b><small>${cat.items.slice(0, 2).join(', ')}</small></span></li>`)}</ul>
      <a class="btn btn--white" href="${url('lokalita/')}">Lokalita ${icon('arrow', 'i--arrow')}</a>
    </div>
    <figure class="loct__map kc-loct__map" data-reveal>
      <div class="kc-loct__svg">${sitePlanSvg(c, { interactive: false })}</div>
      <figcaption>${L.address} · schéma areálu</figcaption>
    </figure>
  </div>
</section>`;
}

export function LocationFull(p, c) {
  const L = c.location;
  return html`<section class="sec loc">
  <div class="wrap loc__grid">
    <div class="loc__text" data-reveal>
      <p class="eyebrow">${L.eyebrow}</p>
      <h2 class="h1 shead__t">${L.title}</h2>
      <div class="prose" style="margin-top:1.25rem">${L.paragraphs.map((x) => html`<p>${text(x)}</p>`)}<p><b>Adresa projektu:</b> ${L.address}</p></div>
      <a class="tlink" style="margin-top:1rem" href="${L.mapLink}" target="_blank" rel="noopener">${icon('pin')} Otevřít na Mapy.cz ${icon('ext')}</a>
    </div>
    <div class="loc__maps kc-locmap" data-reveal>
      <div class="kc-locmap__svg">${sitePlanSvg(c, { interactive: false })}</div>
      <div class="gap-box" data-gap><b>Interaktivní mapa okolí</b><span>${gap('missing', 'GPS projektu a ověřený seznam míst')}</span><span class="small">Komponenta je připravená (mapa + kategorie + výpis), aktivuje se po dodání bodů.</span></div>
    </div>
  </div>
</section>
<section class="sec sec--paper2 loc2">
  <div class="wrap">
    <div class="shead"><div><p class="eyebrow">Občanská vybavenost</p><h2 class="h1 shead__t">Co najdete v okolí</h2></div>
    <p class="shead__p">Pěší a dojezdové časy z konkrétního vstupu projektu doplníme po ověření reálných tras – obecné vzdálenosti záměrně neuvádíme.</p></div>
    <div class="poi">
      ${L.categories.map((cat) => html`<div class="poi__c" data-reveal>
        <h3 class="poi__h">${icon(LOC_ICON[cat.id])} ${cat.title}</h3>
        <ul>${cat.items.map((x) => html`<li><span>${x}</span><span class="poi__d" data-gap>${gap('verify', 'čas chůze / jízdy')}</span></li>`)}
        ${cat.gap ? html`<li data-gap>${gap('client', cat.gap)}</li>` : ''}</ul>
      </div>`)}
    </div>
    <p class="small muted" style="margin-top:2rem">Zdroje: ${L.sources.map((s, i) => html`${i ? ' · ' : ''}<a class="link" href="${s.href}" target="_blank" rel="noopener">${s.label}</a>`)}</p>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- Financing */
export function FinancingSteps(p, c) {
  const F = c.financing;
  return html`<section class="sec fin">
  <div class="wrap">
    <div class="shead"><div><p class="eyebrow">Postup koupě</p><h2 class="h1 shead__t">Od rezervace ke kupní smlouvě</h2></div>
      <p class="shead__p">Standardní postup IKO. ${gap('verify', F.verify)}</p></div>
    <ol class="steps">
      ${F.steps.map((s) => html`<li class="step" data-reveal><span class="step__n">${s.n}</span><h3 class="h3">${s.title}</h3><p class="step__hl">${s.highlight}</p><p class="small">${text(s.text)}</p></li>`)}
    </ol>
  </div>
</section>
<section class="sec sec--paper2 pay">
  <div class="wrap pay__grid">
    <div data-reveal>
      <p class="eyebrow">Splátkový kalendář</p>
      <h2 class="h1 shead__t">Platíte podle postupu výstavby</h2>
      <div class="prose small" style="margin-top:1.25rem">${F.scheduleNotes.map((n) => html`<p>${text(n)}</p>`)}</div>
      <div class="paycalc" data-paycalc>
        <label class="field"><span class="lbl">Kupní cena pro výpočet (Kč)</span><input class="ctrl" type="text" inputmode="numeric" placeholder="zadejte částku" data-paycalc-in></label>
        <p class="small muted">Ceny bytů zatím nejsou zveřejněné – výpočet jen rozpočítá procenta splátek ze zadané částky.</p>
      </div>
    </div>
    <ol class="sched" data-reveal>
      ${F.schedule.map((s) => html`<li class="sched__i" style="--p:${s.pct}"><span class="sched__k">${s.key}</span><span class="sched__bar"><i></i></span><span class="sched__pct">${s.pct} %</span><b class="sched__amt" data-pct="${s.pct}"></b><span class="sched__w">${s.when}${s.note ? html`<small>${s.note}</small>` : ''}</span></li>`)}
    </ol>
  </div>
</section>
<section class="sec kz" id="kz">
  <div class="wrap">
    <div class="shead"><div><p class="eyebrow">Klientské změny</p><h2 class="h1 shead__t">Úpravy podle vás</h2></div><p class="shead__p">${F.clientChanges.intro} ${F.clientChanges.note} ${gap('verify', 'ceny KZ dle projektu Slovanské údolí')}</p></div>
    <div class="kz__grid">
      ${F.clientChanges.levels.map((l) => html`<div class="kz__c" data-reveal><span class="kz__k">${l.key}</span><p class="kz__p">${l.price}</p><p class="small muted">${l.examples}</p></div>`)}
    </div>
  </div>
</section>
<section class="sec sec--paper2 mcalc" id="hypoteka" data-mcalc>
  <div class="wrap mcalc__grid">
    <div data-reveal>
      <p class="eyebrow">Hypoteční kalkulačka</p>
      <h2 class="h1 shead__t">Kolik budete splácet?</h2>
      <p style="margin-top:1rem" class="muted">Orientační výpočet anuitní splátky. Úrokovou sazbu zadáváte sami – nejde o nabídku banky.</p>
      <p style="margin-top:1rem">${gap('client', 'partnerská banka a výchozí parametry')}</p>
    </div>
    <form class="mcalc__form form-card" data-reveal onsubmit="return false">
      <div class="form__body">
        <label class="field"><span class="lbl">Výše úvěru (Kč)</span><input class="ctrl" type="text" inputmode="numeric" placeholder="např. 4 000 000" data-mc="amount"></label>
        <div class="form__row">
          <label class="field"><span class="lbl">Úroková sazba (% p.a.)</span><input class="ctrl" type="text" inputmode="decimal" placeholder="zadejte sazbu" data-mc="rate"></label>
          <label class="field"><span class="lbl">Doba splácení</span><select class="ctrl" data-mc="years">${[15, 20, 25, 30].map((y) => html`<option value="${y}" ${raw(y === 30 ? 'selected' : '')}>${y} let</option>`)}</select></label>
        </div>
        <div class="mcalc__out"><span>Měsíční splátka</span><b data-mc-out>—</b></div>
      </div>
    </form>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- Developer */
export function Developer(p, c) {
  const D = c.developer;
  const full = p.variant === 'full';
  return html`<section class="sec dev${full ? ' dev--full' : ''}">
  <div class="wrap dev__grid">
    <div class="dev__brand" data-reveal>
      <div class="dev__mark">${IKO_SVG('#fff', '#005FAA')}</div>
      <p class="dev__claim">${c.site.claim}</p>
      <div class="dev__tape tape" aria-hidden="true"></div>
    </div>
    <div class="dev__copy" data-reveal>
      <p class="eyebrow">${D.eyebrow}</p>
      <h2 class="h1 shead__t">${D.title}</h2>
      ${D.paragraphs.map((x) => html`<p style="margin-top:1rem">${text(x)}</p>`)}
      ${full ? html`<p style="margin-top:1rem">${text(D.history)}</p>` : ''}
      <dl class="dev__stats">${D.stats.map((s) => html`<div><dt>${s.value}</dt><dd>${s.label}${s.verify ? html` ${gap('verify')}` : ''}</dd></div>`)}</dl>
      ${full ? html`<h3 class="h4" style="margin-top:2rem">Výhody pro naše klienty</h3><ul class="ticks" style="margin-top:.75rem">${D.benefits.map((b) => html`<li>${b}</li>`)}</ul>` : ''}
      <div class="dev__cta">
        ${full ? '' : html`<a class="btn" href="${url('developer/')}">O developerovi ${icon('arrow', 'i--arrow')}</a>`}
        <a class="btn btn--line" href="${c.site.company.web}" target="_blank" rel="noopener">ikoplzen.cz ${icon('ext')}</a>
      </div>
    </div>
  </div>
  <div class="wrap kc-done">
    <div class="shead"><div><p class="eyebrow">Reference</p><h3 class="h2 shead__t">${D.completedTitle}</h3></div><p class="shead__p">Skutečné fotografie dokončených staveb IKO – dvě z nich jen pár ulic od K Cihelnám. ${gap('client', 'nově dokončené projekty')}</p></div>
    <div class="kc-done__grid">${D.completed.map((r) => html`<figure class="kc-done__i" data-reveal><span class="media ratio-43"><img src="${url(r.img)}" alt="${r.name}, ${r.location} – fotografie" loading="lazy"><span class="media__tag">Foto</span></span><figcaption><b>${r.name}</b><small>${r.location}${r.years ? ` · ${r.years}` : ''}</small>${r.note ? html`<span class="small muted">${r.note}</span>` : ''}</figcaption></figure>`)}</div>
  </div>
  ${full ? html`<div class="wrap" style="margin-top:clamp(3rem,2rem + 3vw,5rem)">
    <h3 class="h3">${D.projectsTitle}</h3>
    <div class="projs">${c.site.otherProjects.map((pr) => html`<a class="projs__i" href="${pr.href}" target="_blank" rel="noopener">${IKO_SVG('#005FAA', '#fff', 'projs__m')}<b>${pr.name}</b>${icon('ext')}</a>`)}</div>
  </div>` : ''}
</section>`;
}

/* ---------------------------------------------------------------- News */
const NTYPE = { stavba: 'Z výstavby', video: 'Video', projekt: 'Projekt', clanek: 'Lokalita' };
const cover = (n) => url(n.cover + (n.cover.startsWith('media/viz/') ? '-640.webp' : '.webp'));
const newsCard = (n) => html`<a class="ncard" href="${url(`aktuality/${n.slug}/`)}" data-reveal>
  <span class="ncard__img media ratio-32"><img src="${cover(n)}" alt="" loading="lazy">${n.type === 'video' ? html`<span class="ncard__play">${icon('play')}</span>` : ''}</span>
  <span class="ncard__meta"><span class="ncard__type">${NTYPE[n.type]}</span><span>${n.dateLabel}</span></span>
  <b class="ncard__t">${n.title}</b>
</a>`;

export function NewsList(p, c) {
  const items = c.news.filter((n) => n.slug !== p.exclude).slice(0, p.limit || 99);
  return html`<section class="sec${p.paper ? ' sec--paper2' : ''} news">
  <div class="wrap">
    ${p.title ? html`<div class="shead"><div><p class="eyebrow">${p.eyebrow}</p><h2 class="h1 shead__t">${p.title}</h2></div>${p.limit ? html`<a class="tlink shead__a" href="${url('aktuality/')}">Všechny aktuality ${icon('arrow')}</a>` : ''}</div>` : ''}
    ${p.filters ? html`<div class="news__f" role="group" aria-label="Filtr aktualit">${[['vse', 'Vše'], ['projekt', 'Projekt'], ['stavba', 'Z výstavby'], ['video', 'Video'], ['clanek', 'Lokalita']].map(([k, l], i) => html`<button type="button" class="chip" data-news-f="${k}" aria-pressed="${i === 0}">${l}</button>`)}</div>` : ''}
    <div class="news__grid" data-news>${items.map((n) => html`<div data-ntype="${n.type}">${newsCard(n)}</div>`)}</div>
    ${p.filters ? html`<div class="gap-box" style="margin-top:2rem" data-gap><b>Návrh aktualit</b><span>${gap('verify', 'texty a data aktualit schválí klient')}</span><span class="small">Šablona podporuje perex, text, fotogalerii ze stavby a video. Po zahájení výstavby doporučujeme 1× měsíčně fotoreport.</span></div>` : ''}
  </div>
</section>`;
}

export function NewsDetail(n) {
  return html`<article class="nd">
  <div class="wrap wrap--text">
    <ol class="crumbs"><li><a href="${url('')}">Úvod</a></li><li><a href="${url('aktuality/')}">Aktuality</a></li><li>${n.title}</li></ol>
    <p class="eyebrow">${NTYPE[n.type]} · ${n.dateLabel}</p>
    <h1 class="h-display nd__t">${n.title}</h1>
    <p class="lead" style="margin-top:1.25rem">${text(n.perex)}</p>
    ${n.source ? html`<p style="margin-top:1rem" class="small">Zdroj: <a class="link" href="${n.source.href}" target="_blank" rel="noopener">${n.source.label}</a></p>` : ''}
    ${n.verify ? html`<p style="margin-top:1rem">${gap('verify', n.verify)}</p>` : ''}
  </div>
  ${n.video ? html`<div class="wrap" style="margin-top:2rem"><div class="media ratio-169 nd__video"><video controls playsinline preload="none" poster="${url(`media/video/${n.video}-poster.webp`)}"><source src="${url(`media/video/${n.video}-1080.mp4`)}" type="video/mp4"></video></div></div>`
    : html`<div class="wrap" style="margin-top:2rem">${viz(n.cover.replace('media/viz/', ''), n.title, { cls: 'ratio-169' })}</div>`}
  <div class="wrap wrap--text nd__foot"><a class="tlink" href="${url('aktuality/')}">${icon('arrow-l')} Zpět na aktuality</a></div>
</article>`;
}

/* ---------------------------------------------------------------- Downloads */
export function Downloads(p, c) {
  const D = c.downloads;
  return html`<section class="sec">
  <div class="wrap dl__grid">
    ${D.groups.map((g) => html`<div class="dl__g" data-reveal>
      <h2 class="h4 dl__h">${g.title}</h2>
      <ul class="dlist">${D.items.filter((i) => i.group === g.id).map((i) => i.file
        ? html`<li><a href="${url(i.file)}" target="_blank" rel="noopener">${icon('doc')}<span><b>${i.title}</b>${i.valid ? html`<small>${i.valid}</small>` : ''}</span>${icon('download')}</a></li>`
        : html`<li class="dlist__gap" data-gap><span class="dlist__x">${icon('doc')}<span><b>${i.title}</b><small>${gap('client', i.gap)}</small></span></span></li>`)}</ul>
    </div>`)}
  </div>
  <div class="wrap"><p class="small muted">Prodejní list každého bytu (PDF) najdete v jeho detailu v <a class="link" href="${url('nabidka/')}">nabídce</a>.</p></div>
</section>`;
}
