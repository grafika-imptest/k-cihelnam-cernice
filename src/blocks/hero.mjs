// CMS bloky: HeroRotator (homepage – 3 střídající se animace), PageHero, Intro, ProjectTiles
import { html, raw, url, icon, viz, text } from '../lib/util.mjs';

/** HeroRotator – tři animace (desktop 16:9 / mobil 9:16) se střídají prolínáním; CTA „Vybrat jednotku“. */
export function HeroRotator(p, c) {
  const v = (id, s) => url(`media/video/${id}-${s}`);
  return html`<section class="hero hrot" data-hrot>
  <div class="hero__media">
    ${p.slides.map((s, i) => html`<div class="hrot__slide${i === 0 ? ' is-on' : ''}" data-slide="${i}">
      <video class="hero__video" muted playsinline preload="${i === 0 ? 'auto' : 'none'}" ${raw(i === 0 ? 'autoplay' : '')}
        poster="${v(s.video, 'poster.webp')}" data-poster-m="${v(s.video, 'mobile-poster.webp')}"
        data-src-d="${v(s.video, '1080.mp4')}" data-src-s="${v(s.video, '540.mp4')}" data-src-m="${v(s.video, 'mobile.mp4')}"></video>
    </div>`)}
    <span class="media__tag">Vizualizace · animace</span>
  </div>
  <div class="hero__scrim"></div>
  <div class="wrap hero__in">
    <div class="hero__copy">
      <h1 class="hrot__h1"><span class="eyebrow on-dark">${p.kicker}</span><span class="h-hero hero__title">${p.title}</span></h1>
      <p class="lead hero__lead">${text(p.lead)}</p>
      <div class="hero__cta">
        <a class="btn btn--white btn--lg" href="${url('nabidka/')}">Vybrat jednotku ${icon('arrow', 'i--arrow')}</a>
        <a class="btn btn--ghost btn--lg" href="#registrace">Registrovat zájem</a>
      </div>
    </div>
  </div>
  <div class="hero__bar">
    <div class="wrap hrot__bar">
      <div class="hrot__dots" role="tablist" aria-label="Animace">
        ${p.slides.map((s, i) => html`<button type="button" role="tab" class="hrot__dot" aria-selected="${i === 0}" data-goto="${i}">
          <span class="hrot__n">${String(i + 1).padStart(2, '0')}</span><span class="hrot__l"><b>${s.label}</b><small>${s.sub}</small></span><i class="hrot__prog"><i></i></i></button>`)}
      </div>
      <button class="hero__pause" type="button" aria-label="Pozastavit animace" data-hrot-toggle>${icon('pause')}</button>
    </div>
  </div>
</section>`;
}

/** PageHero – úvod podstránky: titul + perex + volitelně vizualizace. */
export function PageHero(p) {
  return html`<section class="phero${p.image ? ' phero--img' : ''}">
  ${p.image ? html`<div class="phero__media">${viz(p.image, p.imageAlt || '', { eager: true })}</div>` : ''}
  <div class="wrap phero__in">
    ${p.crumbs ? html`<ol class="crumbs">${p.crumbs.map((cr) => html`<li>${cr.href != null ? html`<a href="${url(cr.href)}">${cr.label}</a>` : cr.label}</li>`)}</ol>` : ''}
    <p class="eyebrow${p.image ? ' on-dark' : ''}">${p.eyebrow}</p>
    <h1 class="h-display phero__title">${p.title}</h1>
    ${p.lead ? html`<p class="lead phero__lead">${text(p.lead)}</p>` : ''}
  </div>
</section>`;
}

/** Intro – statement + krátké představení projektu + vizualizace. */
export function Intro(p, c) {
  return html`<section class="sec intro">
  <div class="wrap intro__grid">
    <div class="intro__head" data-reveal>
      <p class="eyebrow">${p.eyebrow}</p>
      <h2 class="h-display intro__title">${p.title}</h2>
    </div>
    <div class="intro__body" data-reveal>
      <p class="lead">${text(c.project.introShort)}</p>
      <p>${text(c.project.intro)}</p>
      <a class="tlink" href="${url('projekt/')}">Více o projektu ${icon('arrow')}</a>
    </div>
    <div class="intro__img" data-reveal>${viz(p.image, p.imageAlt, { sizes: '(min-width: 900px) 40vw, 100vw' })}</div>
  </div>
</section>`;
}

/** ProjectTiles – číselné benefity (marketingový podklad, kap. 5) + dispozice z prodejních listů. */
export function ProjectTiles(p, c) {
  const s = c.stats.all;
  return html`<section class="facts${p.dark ? ' facts--dark' : ''}">
  <div class="wrap facts__grid kc-facts">
    ${c.project.tiles.map((f) => html`<div class="fact" data-reveal><span class="fact__n">${f.value}</span><span class="fact__l">${f.label}</span></div>`)}
    <div class="fact" data-reveal><span class="fact__n fact__n--sm">${s.layouts[0]}–${s.layouts[s.layouts.length - 1]}</span><span class="fact__l">dispozice, ${String(s.areaMin).replace('.', ',')}–${String(s.areaMax).replace('.', ',')} m²</span></div>
  </div>
</section>`;
}
