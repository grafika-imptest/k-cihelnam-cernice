# K Cihelnám, Černice – první klikací návrh webu

Grafický a funkční návrh webu developerského projektu **K Cihelnám, Černice** (IKO Plzeň, Plzeň 8 – Černice).
Navazuje na vizuál a komponenty webu Rezidence Slovanské údolí a centrálního webu ikoplzen.cz.

- **Náhled:** https://grafika-imptest.github.io/k-cihelnam-cernice/
- **Neověřené položky:** stránka „Stav návrhu“ (`/k-overeni/`), na webu jako štítky K OVĚŘENÍ / DOPLNIT KLIENTEM / CHYBÍ PODKLAD.

## Spuštění

```bash
node src/build.mjs        # → dist/
node serve.mjs 5320       # http://localhost:5320
```

Bez závislostí (Node ≥ 20). GitHub Pages: `bash scripts/deploy-pages.sh` (build s `BASE_PATH=/k-cihelnam-cernice/` → větev `gh-pages`).

## Struktura

```
content/          obsah (odpovídá datům v CMS): site, project, units (70 bytů), siteplan, gallery, news, …
  pages/*.json    stránky jako seznam bloků (page builder)
src/              generátor, layout, bloky (blocks/*.mjs = budoucí CMS bloky)
public/           CSS, JS, fonty, média (vizualizace, videa, půdorysy), PDF
scripts/prepare/  příprava dat a médií z podkladů klienta (prodejní listy, soupis jednotek)
```

## Data a jejich původ

- Byty (plochy, místnosti, sklep, stání, venkovní prostor): prodejní listy PDF, 10. 12. 2026 → `scripts/prepare/kc_sheets.py`.
- Situace se 6 vstupy: vektor ze soupisu bytových jednotek → `scripts/prepare/kc_siteplan.py`.
- Texty: marketingový podklad klienta. Vizualizace a animace: klientské úložiště.
- Ceny a stav prodeje zatím nejsou (ceník nejdříve 5/2027) – všude „Cena s ceníkem“, stav „Před prodejem“.

## Co web záměrně neuvádí (do potvrzení klientem)

Ceny, časy dojezdu, parkování v ceně, soukromé střešní terasy, slib klidné lokality, bezbariérovost,
rekuperaci a podlahové topení, termíny výstavby a dokončení.
