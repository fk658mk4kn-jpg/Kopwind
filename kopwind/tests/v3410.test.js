import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { secondenTotMiddernachtNL } from "../lib/server/middernacht.js";
import { stadMetLiveAntwoord, INDEX_CHECKS, INDEX_STEDEN } from "../lib/seo/indexering.js";
import { fmtDatumStempel } from "../lib/steden/serverAntwoord.js";

// v3.41.0 "Bora": verbruik onder de Vercel-grens voor ISR Writes.

test("seconden tot middernacht in Nederland, winter- en zomertijd", () => {
  // 14 december 2026, 22:30 UTC = 23:30 in Nederland (CET)
  assert.equal(secondenTotMiddernachtNL(new Date("2026-12-14T22:30:00Z")), 30 * 60 + 60);
  // 1 juli 2027, 21:00 UTC = 23:00 in Nederland (CEST)
  assert.equal(secondenTotMiddernachtNL(new Date("2027-07-01T21:00:00Z")), 3600 + 60);
  // net na middernacht: bijna een hele dag
  assert.equal(secondenTotMiddernachtNL(new Date("2026-12-14T23:00:30Z")), 86400 - 30 + 60);
});

test("precies 100 stadpagina's dragen het live server-antwoord", () => {
  let n = 0;
  for (const c of INDEX_CHECKS) for (const s of INDEX_STEDEN) if (stadMetLiveAntwoord(c, s)) n++;
  assert.equal(n, 100);
  assert.equal(stadMetLiveAntwoord("terras", "zwolle"), false);
});

test("tijdstempel van het server-antwoord noemt de datum", () => {
  const d = new Date(2026, 11, 14, 9, 5);
  assert.equal(fmtDatumStempel(d, "nl"), "14 december om 09:05");
  assert.equal(fmtDatumStempel(d, "en"), "14 December at 09:05");
});

test("geen route ververst nog elk half uur of elk uur, behalve home en noorderlicht", () => {
  const app = new URL("../app/", import.meta.url).pathname;
  const toegestaan = new Map([["page.js", 3600], ["kan-ik-het-noorderlicht-zien/page.js", 900]]);
  const loop = (dir, rel = "") => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) loop(`${dir}/${e.name}`, r);
      else if (e.name === "page.js") {
        const m = readFileSync(`${dir}/${e.name}`, "utf8").match(/export const revalidate = (\d+);/);
        if (m && Number(m[1]) < 86400) assert.equal(Number(m[1]), toegestaan.get(r), `${r} ververst elke ${m[1]} seconden`);
      }
    }
  };
  assert.ok(existsSync(app));
  loop(app);
});

test("OG-afbeeldingen per check worden bij de build gemaakt", () => {
  const og = readFileSync(new URL("../app/[tool]/opengraph-image.js", import.meta.url), "utf8");
  assert.match(og, /export function generateStaticParams/);
  assert.match(og, /export const dynamicParams = false/);
});

test("v3.41.1: externe GET-aanroepen gaan nooit via de Data Cache", () => {
  const ext = readFileSync(new URL("../lib/server/externe.js", import.meta.url), "utf8");
  for (const m of ext.matchAll(/await fetch\(([^;]*?)\);/gs)) {
    const aanroep = m[1];
    if (/method: "POST"/.test(aanroep)) continue;
    assert.match(aanroep, /no-store|fetchOpties/, `fetch zonder no-store: ${aanroep.slice(0, 60)}`);
  }
  const api = new URL("../app/api/", import.meta.url).pathname;
  const loop = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) loop(`${dir}/${e.name}`);
      else if (e.name === "route.js") {
        const s = readFileSync(`${dir}/${e.name}`, "utf8");
        if (s.includes('dynamic = "force-dynamic"')) assert.match(s, /fetchCache = "force-no-store"/, `${dir} mist fetchCache`);
      }
    }
  };
  loop(api);
});
