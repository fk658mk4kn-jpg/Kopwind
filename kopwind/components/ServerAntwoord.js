import { haalHourly } from "@/lib/server/externe";
import { BASIS_VELDEN } from "@/lib/engine/weerbasis";
import { bouwStadAntwoord, nuInNederland, fmtDatumStempel } from "@/lib/steden/serverAntwoord";
import { verversNa } from "@/lib/server/verversing";

/** v3.41.0: van een half uur (hele route) naar drie uur, alleen voor de kernpagina's. */
export const VERVERS_SERVER_ANTWOORD = 3 * 3600;
import { kies } from "@/lib/i18n/locale";

/**
 * Server-antwoordblok voor de stadpagina's (v3.27.0 "Solano"): het
 * verdict, de kernzin en een tijdstempel, server-side gerenderd zodat
 * het antwoord in de ruwe HTML staat (snippets, AI-citeerbaarheid).
 * Draait op standaardinstellingen; de live check eronder rekent na
 * hydration met de voorkeuren van de bezoeker en is dus leidend.
 *
 * Robuust by design: een timeout van vier seconden en elke fout geeft
 * null terug, dan rendert de pagina gewoon zonder blok (zoals voor
 * deze versie). Sinds v3.41.0 ververst het blok elke drie uur en alleen
 * op de kernpagina's (zie stadMetLiveAntwoord); het tijdstempel met datum
 * maakt de leeftijd eerlijk. verversNa staat voor de weeraanroep, zodat
 * ook een pagina waarvan de aanroep mislukte later opnieuw probeert.
 */
export default async function ServerAntwoord({ tool, stad }) {
  await verversNa(VERVERS_SERVER_ANTWOORD);
  let hourly = null;
  try {
    hourly = await Promise.race([
      haalHourly(stad.lat, stad.lon, tool.weerVelden ?? BASIS_VELDEN, 2, {
        next: { revalidate: VERVERS_SERVER_ANTWOORD },
      }),
      new Promise((_, weiger) => setTimeout(() => weiger(new Error("timeout")), 4000)),
    ]);
  } catch {
    return null;
  }
  const nu = nuInNederland();
  const antwoord = bouwStadAntwoord(tool, hourly, nu);
  if (!antwoord) return null;

  return (
    <div className="stad-antwoord">
      <p className="stad-antwoord-kern">
        <span className={"badge " + antwoord.kleur}>{antwoord.label}</span>
        <span className="stad-antwoord-zin">{antwoord.zin}</span>
      </p>
      {antwoord.metric && <p className="stad-antwoord-metric">{antwoord.metric}</p>}
      <p className="stad-antwoord-noot">
        {kies({
          nl: `Berekend op ${fmtDatumStempel(nu, "nl")} op standaardinstellingen; de check hieronder rekent live met jouw voorkeuren.`,
          en: `Calculated on ${fmtDatumStempel(nu, "en")} on default settings; the check below runs live with your own preferences.`,
        })}
      </p>
    </div>
  );
}
