// CMS bloky: Features (benefity projektu), VideoBanner, BrickStory, About, TechFacts, Timeline
import { html, url, icon, viz, text, gap } from '../lib/util.mjs';

const lazyVideo = (id, cls = '') => html`<div class="media ratio-43 ${cls}"><video muted loop playsinline preload="none" poster="${url(`media/video/${id}-poster.webp`)}" data-lazy-video data-autoplay-visible><source src="${url(`media/video/${id}-1080.mp4`)}" type="video/mp4" media="(min-width: 800px)"><source src="${url(`media/video/${id}-540.mp4`)}" type="video/mp4"></video><span class="media__tag">Vizualizace · animace</span></div>`;

/** Features – hlavní prodejní argumenty (vnitroblok, terasy, parkování, venkovní prostor, měřítko). */
export function Features(p, c) {
  const list = p.ids ? p.ids.map((id) => c.project.features.find((f) => f.id === id)) : c.project.features;
  return html`${p.title ? html`<section class="sec sec--tight kc-fhead"><div class="wrap"><div class="shead"><div><p class="eyebrow">${p.eyebrow}</p><h2 class="h1 shead__t">${p.title}</h2></div>${p.lead ? html`<p class="shead__p">${text(p.lead)}</p>` : ''}</div></div></section>` : ''}
  ${list.map((f, i) => html`<section class="sec tdet kc-feat${i % 2 ? ' tdet--alt' : ''}" id="${f.id}">
    <div class="wrap tdet__grid">
      <div class="tdet__media" data-reveal>
        ${f.video && p.video !== false ? lazyVideo(f.video) : viz(f.image, f.imageAlt, { cls: 'ratio-43', sizes: '(min-width: 900px) 50vw, 100vw' })}
      </div>
      <div class="tdet__body" data-reveal>
        <p class="eyebrow">${String(i + 1).padStart(2, '0')} · ${f.eyebrow}</p>
        <h2 class="h1 shead__t">${f.title}</h2>
        <p class="lead">${text(f.text)}</p>
        <ul class="ticks ticks--2">${f.bullets.map((b) => html`<li>${b}</li>`)}</ul>
        ${f.verify ? html`<p class="kc-verify">${gap('verify', f.verify)}</p>` : ''}
      </div>
    </div>
  </section>`)}`;
}

/** VideoBanner – fullscreen animace ve smyčce s titulkem. */
export function VideoBanner(p) {
  return html`<section class="vband" data-vband>
  <video class="vband__video" muted loop playsinline preload="none" poster="${url(`media/video/${p.video}-poster.webp`)}" data-lazy-video>
    <source src="${url(`media/video/${p.video}-1080.mp4`)}" type="video/mp4" media="(min-width: 800px)">
    <source src="${url(`media/video/${p.video}-540.mp4`)}" type="video/mp4">
  </video>
  <div class="vband__scrim"></div>
  <div class="wrap vband__in">
    <p class="eyebrow on-dark">${p.eyebrow}</p>
    <h2 class="h-display vband__title">${p.title}</h2>
    ${p.text ? html`<p class="lead vband__text">${text(p.text)}</p>` : ''}
    ${p.cta ? html`<a class="btn btn--white" href="${url(p.cta.href)}">${p.cta.label} ${icon('arrow', 'i--arrow')}</a>` : ''}
  </div>
  <span class="media__tag">Vizualizace · animace</span>
  <button class="vband__toggle" type="button" aria-label="Přehrát / pozastavit video" data-vband-toggle>${icon('pause')}</button>
</section>`;
}

/** BrickStory – fasády s cihelnými pásky a příběh černických cihelen. */
export function BrickStory(p, c) {
  const b = c.project.brick;
  return html`<section class="sec kc-brick">
  <div class="kc-brick__tex" aria-hidden="true"></div>
  <div class="wrap kc-brick__grid">
    <div class="kc-brick__copy" data-reveal>
      <p class="eyebrow on-dark">${b.eyebrow}</p>
      <h2 class="h-display kc-brick__t">${b.title}</h2>
      <p class="lead">${text(b.text)}</p>
      <p class="kc-brick__q">„Cihla odkazuje na historickou výrobu cihel v okolí a dává projektu lokální charakter.“</p>
      <p class="kc-verify">${gap('client', b.gap)}</p>
    </div>
    <div class="kc-brick__img" data-reveal>${viz(b.image, b.imageAlt, { cls: 'ratio-34', sizes: '(min-width: 900px) 40vw, 100vw' })}</div>
  </div>
</section>`;
}

/** About – text o projektu (podstránka Projekt). */
export function About(p, c) {
  return html`<section class="sec arch">
  <div class="wrap arch__grid">
    <div data-reveal>
      <p class="eyebrow">${p.eyebrow}</p>
      <h2 class="h1 shead__t">${p.title}</h2>
      <div class="prose" style="margin-top:1.25rem">
        <p class="lead">${text(c.project.about[0])}</p>
        ${c.project.about.slice(1).map((x) => html`<p>${text(x)}</p>`)}
      </div>
    </div>
    <div class="arch__imgs" data-reveal>
      ${viz('kc-0035', 'Areál z výšky – tři domy kolem vnitrobloku', { cls: 'ratio-43', sizes: '(min-width: 900px) 30vw, 50vw' })}
      ${viz('kc-0011', 'Chodník podél bytového domu', { cls: 'ratio-34', sizes: '(min-width: 900px) 20vw, 50vw' })}
    </div>
  </div>
</section>`;
}

/** TechFacts – technické údaje přeložené do srozumitelných benefitů. */
export function TechFacts(p, c) {
  return html`<section class="sec sec--paper2" id="technika">
  <div class="wrap">
    <div class="shead"><div><p class="eyebrow">${p.eyebrow}</p><h2 class="h1 shead__t">${p.title}</h2></div>
      <a class="tlink shead__a" href="${url('standardy/')}">Standardy ${icon('arrow')}</a></div>
    <dl class="tech__list kc-tech">
      ${c.project.technical.map((t) => html`<div class="tech__row" data-reveal><dt>${t.label}</dt><dd>${t.value}${t.verify ? html` ${gap('verify', t.verify)}` : ''}</dd></div>`)}
    </dl>
    <p class="small muted" style="margin-top:1.5rem">Zdroj: projektová dokumentace (DPZ, projectstudio8) dle marketingového podkladu klienta. Bezbariérové řešení bytů není navrženo.</p>
  </div>
</section>`;
}

/** Timeline – stav projektu. Termíny se zobrazí až po potvrzení klientem. */
export function Timeline(p, c) {
  const items = c.project.timeline;
  return html`<section class="sec sec--paper2 tline" id="harmonogram">
  <div class="wrap tline__grid">
    <div>
      <p class="eyebrow">${p.eyebrow}</p>
      <h2 class="h1 shead__t">${p.title}</h2>
      <p class="muted" style="margin-top:1rem;max-width:42ch">Projekt je ve fázi přípravy. Termíny prodeje a výstavby zveřejníme po jejich potvrzení – registrovaní zájemci se je dozvědí jako první.</p>
      <a class="btn" style="margin-top:1.5rem" href="${p.local ? '#registrace' : url('kontakt/')}">Registrovat zájem ${icon('arrow', 'i--arrow')}</a>
    </div>
    <ol class="tline__list">
      ${items.map((t) => html`<li class="tline__item${t.done ? ' is-done' : ''}" data-reveal>
        <span class="tline__dot"></span>
        <span class="tline__v">${t.value}</span>
        <span class="tline__l">${t.label}${t.verify ? html` ${gap('verify', t.verify)}` : ''}</span>
      </li>`)}
    </ol>
  </div>
</section>`;
}
