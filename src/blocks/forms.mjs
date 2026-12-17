// CMS bloky: CTA, ContactForm, Favorites, Compare, PrototypeInfo
import { html, raw, url, icon, viz, text, gap } from '../lib/util.mjs';

export function CTA(p, c) {
  return html`<section class="cta">
  <div class="cta__media">${viz(p.image || 'kc-0044', p.imageAlt || 'Výhled z lodžie do vnitrobloku', { sizes: '50vw' })}</div>
  <div class="cta__panel">
    <p class="eyebrow on-dark">${p.eyebrow}</p>
    <h2 class="h-display cta__t">${p.title}</h2>
    <p class="lead" style="color:#fff;margin-top:1rem">${text(p.text)}</p>
    <div class="cta__acts">
      <a class="btn btn--white btn--lg" href="${url(p.href || 'kontakt/')}">${p.button || 'Registrovat zájem'} ${icon('arrow', 'i--arrow')}</a>
      <a class="cta__tel" href="tel:${c.site.sales.phoneHref}">${icon('phone')} ${c.site.sales.phone}</a>
    </div>
  </div>
</section>`;
}

/** ContactForm – krátká registrace zájemce / poptávka bytu. V návrhu bez backendu. V produkci: formulář → CRM / e-mail obchodu. */
export function ContactForm(p, c, unit = null) {
  const s = c.site;
  const id = unit ? 'poptavka' : (p.id || 'registrace');
  return html`<section class="sec contact${p.paper ? ' sec--paper2' : ''}" id="${id}">
  <div class="wrap contact__grid">
    <div class="contact__info">
      <p class="eyebrow">${p.eyebrow || 'Poptávka'}</p>
      <h2 class="h1 shead__t">${unit ? `Zájem o ${unit.label.toLowerCase()} · ${unit.building}` : p.title}</h2>
      <p style="margin-top:1rem">${text(p.text || 'Zanechte nám kontakt. Jakmile zveřejníme ceník a zahájíme prodej, ozveme se vám jako prvním.')}</p>
      <ul class="ticks" style="margin-top:1.25rem"><li>nezávazně a zdarma</li><li>ceník a dostupnost dříve než ostatní</li><li>osobní konzultace výběru bytu</li></ul>
      <div class="contact__cards">
        <a class="ccard" href="tel:${s.sales.phoneHref}">${icon('phone')}<span><small>Prodej bytů</small><b>${s.sales.phone}</b></span></a>
        <a class="ccard" href="mailto:${s.sales.email}">${icon('mail')}<span><small>E-mail</small><b>${s.sales.email}</b></span></a>
      </div>
      <div class="contact__person" data-gap>${gap('client', 'jméno a foto obchodníka · příjemce poptávek v CRM')}</div>
    </div>
    <form class="form form-card" data-form novalidate>
      <div class="form__body">
        ${unit ? html`<div class="form__unit"><img src="${url(unit.media.plan.replace('plans/', 'plans-thumb/'))}" alt=""><span><small>Poptávaný byt</small><b>${unit.label} · ${unit.layout}</b>${unit.building} · vchod ${unit.entrance} · ${unit.floor}</span><input type="hidden" name="jednotka" value="${unit.code}"></div>` : html`<div class="field">
          <span class="lbl">Mám zájem o</span>
          <div class="kc-pick" role="group" aria-label="Dispozice">${['1+kk', '2+kk', '3+kk', '4+kk'].map((l) => html`<label class="kc-pick__i"><input type="checkbox" name="dispozice" value="${l}"><span>${l}</span></label>`)}</div>
        </div>`}
        <div class="form__row">
          <div class="field"><label for="f-name">Jméno a příjmení *</label><input id="f-name" class="ctrl" name="jmeno" autocomplete="name" required maxlength="100"><span class="field__err">Vyplňte jméno.</span></div>
          <div class="field"><label for="f-phone">Telefon</label><input id="f-phone" class="ctrl" name="telefon" type="tel" autocomplete="tel" inputmode="tel"></div>
        </div>
        <div class="field"><label for="f-mail">E-mail *</label><input id="f-mail" class="ctrl" name="email" type="email" autocomplete="email" required maxlength="60"><span class="field__err">Zadejte platný e-mail.</span></div>
        <div class="field"><label for="f-msg">Zpráva</label><textarea id="f-msg" class="ctrl" name="zprava" rows="3">${unit ? `Dobrý den, mám zájem o ${unit.label} (${unit.code}, ${unit.layout}). Prosím o informace k ceně a rezervaci.` : ''}</textarea></div>
        <div class="field" data-fav-attach hidden><label class="check"><input type="checkbox" name="oblibene" checked> <span>Přiložit mé oblíbené byty: <b data-fav-list></b></span></label></div>
        <label class="check field" data-gdpr><input type="checkbox" name="gdpr" required> <span>Souhlasím se <a class="link" href="${s.company.gdpr}" target="_blank" rel="noopener">zpracováním osobních údajů</a> pro účely registrace zájemce. *</span></label>
        <button class="btn btn--lg btn--block" type="submit">${unit ? 'Odeslat poptávku' : 'Chci informace jako první'} ${icon('arrow', 'i--arrow')}</button>
        <p class="small muted">${gap('verify', 'Návrh: formulář se neodesílá. V produkci napojení na CRM a e-mail obchodu + neviditelná antispamová ochrana.')}</p>
      </div>
      <div class="form__ok" role="status">${icon('check')} Děkujeme, registrace je připravena k odeslání. <span class="small" style="display:block;font-weight:400;margin-top:.4rem">V návrhu se data nikam neodesílají.</span></div>
    </form>
  </div>
</section>`;
}

export function Favorites(p, c) {
  return html`<section class="sec favs" data-favs-page>
  <div class="wrap">
    <div class="favs__empty" data-favs-empty>
      <p class="h3">Zatím nemáte žádné oblíbené byty.</p>
      <p class="muted" style="margin-top:.5rem">Byt uložíte ikonou ${icon('heart')} v nabídce nebo v detailu. Oblíbené se ukládají jen ve vašem prohlížeči.</p>
      <a class="btn" style="margin-top:1.5rem" href="${url('nabidka/')}">Přejít do nabídky ${icon('arrow', 'i--arrow')}</a>
    </div>
    <div data-favs-list hidden>
      <div class="sel__head"><p class="sel__count"><b data-favs-n></b> uložených bytů</p>
        <div class="sel__tools"><button class="btn btn--ink btn--sm" type="button" data-favs-cmp>${icon('compare')} Porovnat vše</button><button class="btn btn--ink btn--sm" type="button" data-favs-share>${icon('share')} Sdílet seznam</button><a class="btn btn--sm" href="${url('kontakt/?oblibene=1')}">Poptat vybrané ${icon('arrow', 'i--arrow')}</a></div></div>
      <div class="ulist" data-favs-rows></div>
    </div>
  </div>
</section>`;
}

export function Compare(p, c) {
  return html`<section class="sec cmp" data-cmp-page>
  <div class="wrap">
    <div class="favs__empty" data-cmp-empty>
      <p class="h3">K porovnání zatím nic není.</p>
      <p class="muted" style="margin-top:.5rem">Přidejte 2–4 byty ikonou ${icon('compare')} v nabídce.</p>
      <a class="btn" style="margin-top:1.5rem" href="${url('nabidka/')}">Přejít do nabídky ${icon('arrow', 'i--arrow')}</a>
    </div>
    <div data-cmp-wrap hidden>
      <div class="sel__head"><p class="sel__count"><b data-cmp-n></b> byty v porovnání <span class="muted small">(max. 4)</span></p>
        <div class="sel__tools"><label class="switch"><input type="checkbox" data-cmp-diff> <span>Zvýraznit rozdíly</span></label><button class="btn btn--ink btn--sm" type="button" data-cmp-clear>Vymazat</button></div></div>
      <div class="cmpt" data-cmp-table tabindex="0" aria-label="Tabulka porovnání – lze posouvat do stran"></div>
    </div>
  </div>
</section>`;
}

export function VerifyInfo(p, c) {
  const unitVerify = c.units.filter((u) => u.verify.some((v) => !v.startsWith('Marketingový podklad uvádí u bytů v 1. NP')));
  const groups = [
    ['Obchodní údaje (blokují spuštění prodeje)', [
      ['client', 'Ceník bytů – nejdříve 5/2027; do té doby stav „Před prodejem“ a „Cena s ceníkem“'],
      ['verify', 'Zda je garážové stání součástí kupní ceny (prodejní listy stání přiřazují, podmínky neuvádějí)'],
      ['verify', 'Termíny zahájení prodeje, výstavby a dokončení – na webu záměrně neuvedeny (dokumentace: 3Q 2027 – 3Q 2029)'],
      ['client', 'Postup financování, pravidla klientských změn a vzor rezervační smlouvy pro K Cihelnám (nyní převzato ze Slovanského údolí)'],
      ['client', 'Jméno a kontakt obchodníka, příjemce poptávek v CRM'],
    ]],
    ['Projekt a byty', [
      ['verify', 'Režim užívání střešních teras – společné pro vstup / minizahrádky; nesmí působit jako soukromé terasy bytů'],
      ['verify', 'Zahrady v 1. NP: prodejní listy uvádějí „TERASA“ (26–114 m²) včetně zeleně – vymezení zahrady, oplocení'],
      ['verify', c.project.areaNote],
      ['missing', 'Orientace bytů ke světovým stranám (není v prodejních listech)'],
      ['client', 'Finální standardy vybavení + katalog (PDF), PENB'],
      ['client', 'Historické podklady o černických cihelnách pro sekci fasád'],
    ]],
    ['Lokalita', [
      ['verify', 'Pěší a dojezdové časy – podklad zakazuje uvádět bez měření reálné trasy; na webu nejsou'],
      ['missing', 'GPS projektu a ověřený seznam míst (MHD, lékaři, příroda) pro interaktivní mapu'],
    ]],
    ['Obsah a média', [
      ['verify', 'Aktuality jsou návrh – texty a data schválí klient'],
      ['verify', 'Interiérové vizualizace jsou ilustrační – vybavení není součástí standardu'],
      ['verify', 'Čísla IKO (35 let, 1875+ bytů…) převzata z centrálního webu – nezávisle neověřeno'],
      ['client', 'Doména (cernice-kcihelnam.cz) a hosting'],
    ]],
  ];
  return html`<section class="sec">
  <div class="wrap proto">
    <div class="prose">
      <p class="lead">První klikací návrh webu K Cihelnám, Černice. Vizuál, typografie (Pepi) a komponenty navazují na web Rezidence Slovanské údolí a centrální web IKO. Data 70 bytů jsou z prodejních listů (projectstudio8, 10. 12. 2026), texty z marketingového podkladu klienta, vizualizace a animace z klientského úložiště.</p>
      <h2>Jak číst značky</h2>
      <p>${gap('verify', 'údaj je v podkladech nejasný, liší se, nebo ho podklad sám označuje k ověření')}</p>
      <p>${gap('client', 'klient musí dodat')} ${gap('missing', 'podklad neexistuje')}</p>
      <p><label class="switch"><input type="checkbox" data-toggle-gaps> <span>Skrýt značky v celém webu (náhled „čistého“ webu)</span></label></p>
      <h2>Co web záměrně neuvádí</h2>
      <ul>${c.project.dontSay.map((x) => html`<li>${x}</li>`)}<li>Odhadované ceny, termíny dojezdu ani zahrnutí parkování v ceně.</li><li>Soukromé střešní terasy – terasy jsou prezentovány jako společné.</li></ul>
    </div>
    ${groups.map(([t, items]) => html`<div class="kc-vlist"><h2 class="h3">${t}</h2><ul>${items.map(([k, v]) => html`<li>${gap(k)} <span>${v}</span></li>`)}</ul></div>`)}
    <div class="kc-vlist"><h2 class="h3">Rozdíly v prodejních listech (${unitVerify.length})</h2><ul>${unitVerify.map((u) => html`<li><a class="link" href="${url(`nabidka/${u.slug}/`)}">${u.label} ${u.building}</a> <span>${u.verify.filter((v) => !v.startsWith('Marketingový podklad uvádí u bytů v 1. NP')).join(' ')}</span></li>`)}</ul></div>
  </div>
</section>`;
}
