import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { HUB_NAAM, WINDSTRIP_DEMO } from "@/lib/brand";
import { vindTool, alleToolSlugs } from "@/lib/tools";
import { CATEGORIEEN } from "@/lib/categorieen";
import { IS_EN } from "@/lib/i18n/locale";
import { vindAfteller, vraagVan, alleAftelSlugs } from "@/lib/aftellen";
import { kleurDivergerend } from "@/lib/engine/kleuren";

/**
 * OG-image per tool (dekt ook de onderliggende stad-pagina's): de vraag
 * van de tool groot, de windstrip als signature, het merk als afzender.
 */

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// v3.41.0: alle afbeeldingen worden bij de build gemaakt (dezelfde set als
// app/[tool]/page.js), zodat er bij een bezoek geen functie meer draait.
// Tot v3.40.1 draaide dit live en faalde elke aanroep (100 procent fouten
// in Vercel), omdat het lettertype niet in de functiebundel zat.
export const dynamicParams = false;
export function generateStaticParams() {
  return [
    ...alleToolSlugs().map((slug) => ({ tool: slug })),
    ...CATEGORIEEN.map((c) => ({ tool: c.slug })),
    ...(IS_EN ? [] : alleAftelSlugs().map((slug) => ({ tool: slug }))),
  ];
}

const FONT_PADEN = [
  path.join(process.cwd(), "assets", "og", "BricolageGrotesque-700.woff"),
  path.join(process.cwd(), "kopwind", "assets", "og", "BricolageGrotesque-700.woff"),
];

/** Het lettertype, of null: zonder lettertype valt de afbeelding terug op de standaardletter in plaats van te falen. */
async function laadFont() {
  for (const p of FONT_PADEN) {
    try {
      return await readFile(p);
    } catch {
      // volgende pad proberen
    }
  }
  return null;
}

export default async function Image({ params }) {
  const tool = vindTool(params.tool);
  const afteller = tool ? null : vindAfteller(params.tool);
  const vraag = tool?.korteVraag ?? (afteller ? vraagVan(afteller) : HUB_NAAM);
  const font = await laadFont();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#1B2733",
          padding: "72px 80px",
          fontFamily: font ? "Bricolage" : undefined,
        }}
      >
        <div style={{ display: "flex", fontSize: 34, color: "#C9D6E2" }}>
          {HUB_NAAM.toLowerCase()}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 76,
            color: "#F2B705",
            lineHeight: 1.08,
            marginTop: 18,
          }}
        >
          {vraag}
        </div>
        <div
          style={{
            display: "flex",
            height: 84,
            borderRadius: 18,
            overflow: "hidden",
            marginTop: 52,
          }}
        >
          {WINDSTRIP_DEMO.map((x, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                width: `${100 / WINDSTRIP_DEMO.length}%`,
                height: "100%",
                background: kleurDivergerend(x),
              }}
            />
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      ...(font ? { fonts: [{ name: "Bricolage", data: font, weight: 700, style: "normal" }] } : {}),
    }
  );
}
