import { unstable_cache } from "next/cache";
import { secondenTotMiddernachtNL } from "./middernacht.js";

export { secondenTotMiddernachtNL };

/**
 * lib/server/verversing.js (v3.41.0 "Bora")
 *
 * Verversing per pagina in plaats van per route. Een route met
 * `export const revalidate = false` blijft statisch, tenzij de pagina
 * tijdens het renderen een van deze helpers aanroept: dan krijgt alleen
 * die pagina een eigen verversingstijd (Next neemt de laagste tijd die
 * tijdens het renderen voorkomt). Zo kost een pagina zonder live inhoud
 * geen ISR Writes meer, en ververst een teller precies na middernacht in
 * plaats van elk uur.
 *
 * Achtergrond: op Vercel Hobby geldt een grens van 200.000 ISR Writes per
 * 30 dagen. In november en december 2026 ging de site daaroverheen door
 * de ruim tweeduizend stadpagina's die elk half uur opnieuw werden
 * opgebouwd zodra een bezoeker of crawler langskwam.
 */

/** Laat de huidige pagina na `seconden` verversen (minimaal een minuut). */
export async function verversNa(seconden) {
  const s = Math.max(60, Math.round(Number(seconden) || 0));
  await unstable_cache(async () => s, ["kv-verversing", String(s)], { revalidate: s })();
}

/** Laat de huidige pagina verversen bij de eerste aanvraag na middernacht. */
export async function verversNaMiddernacht(nu = new Date()) {
  await verversNa(secondenTotMiddernachtNL(nu));
}
