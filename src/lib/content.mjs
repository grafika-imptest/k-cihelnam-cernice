// Načtení obsahu (content/*.json) a odvozené údaje.
// V CMS bude nahrazeno dotazy na API – UI bloky dostávají stejně tvarovaná data.

import fs from 'node:fs';

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../../content/${f}`, import.meta.url), 'utf8'));

export function loadContent() {
  const c = {
    site: read('site.json'),
    project: read('project.json'),
    units: read('units.json').units,
    unitsMeta: read('units.json')._meta,
    siteplan: read('siteplan.json'),
    standards: read('standards.json'),
    location: read('location.json'),
    financing: read('financing.json'),
    news: read('news.json').items,
    downloads: read('downloads.json'),
    developer: read('developer.json'),
    gallery: read('gallery.json'),
    pages: Object.fromEntries(fs.readdirSync(new URL('../../content/pages/', import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => [f.replace('.json', ''), read(`pages/${f}`)])),
  };
  c.stats = stats(c.units);
  return c;
}

export const TYPE = { byt: { one: 'Byt', many: 'Byty', gen: 'bytů' } };
/** Stavy: „pripravujeme“ = prodej ještě nebyl zahájen (výchozí do dodání ceníku). */
export const STATUS = { pripravujeme: 'Před prodejem', volne: 'Volné', rezervovano: 'Rezervováno', prodano: 'Prodáno' };
export const BUILDINGS = { BD1: { name: 'Bytový dům 1', entrances: [1, 2] }, BD2: { name: 'Bytový dům 2', entrances: [3, 4] }, BD3: { name: 'Bytový dům 3', entrances: [5, 6] } };
export const FLOORS = ['1.NP', '2.NP', '3.NP'];
export const outdoorTotal = (u) => +(((u.areas.loggia || 0) + (u.areas.terrace || 0)).toFixed(1));
const layoutKey = (l) => parseFloat(l);

function summarize(list) {
  const avail = list.filter((u) => u.status === 'volne' || u.status === 'pripravujeme');
  const areas = list.map((u) => u.areas.floor);
  const layouts = [...new Set(list.map((u) => u.layout))].sort((a, b) => layoutKey(a) - layoutKey(b));
  const byLayout = Object.fromEntries(layouts.map((l) => [l, list.filter((u) => u.layout === l).length]));
  return { total: list.length, avail: avail.length, free: list.filter((u) => u.status === 'volne').length, areaMin: Math.min(...areas), areaMax: Math.max(...areas), layouts, byLayout,
    garden: list.filter((u) => u.areas.terrace).length };
}

function stats(units) {
  const s = { all: summarize(units) };
  for (const b of Object.keys(BUILDINGS)) s[b] = summarize(units.filter((u) => u.building === b));
  for (let e = 1; e <= 6; e++) s[`V${e}`] = summarize(units.filter((u) => u.entrance === e));
  return s;
}

/** Slim unit record for the client-side selector (public/data/units.json). */
export function clientUnit(u) {
  return {
    id: u.id, slug: u.slug, type: u.type, b: u.building, e: u.entrance, n: u.number, label: u.label, code: u.code,
    layout: u.layout, floor: u.floor, fo: u.floorOrder, status: u.status, price: u.price,
    area: u.areas.floor, loggia: u.areas.loggia || 0, terrace: u.areas.terrace || 0,
    cellar: u.cellar?.area ?? null, cellarNo: u.cellar?.no ?? null, parkingNo: u.parking?.no ?? null,
    plan: u.media.plan, thumb: u.media.plan.replace('plans/', 'plans-thumb/'), verify: u.verify.length,
  };
}
