import { notFound } from "next/navigation";
import Icoon from "@/components/Icoon";
import Link from "next/link";
import { TOOLS, vindTool, alleToolSlugs } from "@/lib/tools";
import { inhoudVoorTool } from "@/content";
import { STEDEN } from "@/lib/steden/nl";
import { HUB_NAAM } from "@/lib/brand";
import FietsTool from "@/components/tools/FietsTool";
import LocatieTool from "@/components/tools/LocatieTool";
import RegenTimingTool from "@/components/tools/RegenTimingTool";
import ParapluTool from "@/components/tools/ParapluTool";
import Broodkruimel from "@/components/Broodkruimel";
import StemPeiling from "@/components/StemPeiling";
import DeelKnop from "@/components/DeelKnop";
import AdSlot from "@/components/AdSlot";
import GerelateerdBlok from "@/components/GerelateerdBlok";
import { S } from "@/lib/strings";
import { LOCALE } from "@/lib/i18n/locale";
import { CATEGORIEEN, vindCategorie } from "@/lib/categorieen";
import Storefront from "@/components/Storefront";
import RecentTracker from "@/components/RecentTracker";
import TekstMetLinks from "@/components/TekstMetLinks";
import AdviesBlok from "@/components/AdviesBlok";
import { platteTekst } from "@/lib/inlineLinks";
import { stadAnker } from "@/lib/steden/stadTemplates";
import { IS_EN } from "@/lib/i18n/locale";
import { alleAftelSlugs, vindAfteller, aftelMeta } from "@/lib/aftellen";
import AftelPagina from "@/components/aftellen/AftelPagina";
import { verversNaMiddernacht } from "@/lib/server/verversing";

/**
 * Dynamische toolpagina uit het register (§6): de tool bovenaan, de
 * SEO-tekst eronder, plus stadslinks als topical-authority-hefboom.
 */

export const dynamicParams = false;
// v3.35.0: een uur, want de aftelpagina's dragen de telling van vandaag in
// de server-HTML en in de title. v3.41.0: de route is statisch; alleen de
// aftelpagina's verversen, precies bij de eerste aanvraag na middernacht.
export const revalidate = false;

export function generateStaticParams() {
  return [
    ...alleToolSlugs().map((slug) => ({ tool: slug })),
    ...CATEGORIEEN.map((c) => ({ tool: c.slug })),
    // Aftellers (v3.35.0) zijn alleen Nederlands; op de EN-site geen pagina.
    ...(IS_EN ? [] : alleAftelSlugs().map((slug) => ({ tool: slug }))),
  ];
}

export function generateMetadata({ params }) {
  const afteller = IS_EN ? null : vindAfteller(params.tool);
  if (afteller) {
    const meta = aftelMeta(afteller);
    return {
      title: meta.title,
      description: meta.description,
      alternates: { canonical: `/${afteller.slug}` },
      openGraph: { type: "website", title: meta.title, description: meta.description, url: `/${afteller.slug}` },
    };
  }
  const categorie = vindCategorie(params.tool);
  if (categorie) {
    const titel =
      LOCALE === "en"
        ? `${categorie.titel}: today's checks`
        : `${categorie.titel} vandaag: alle checks`;
    return {
      title: titel,
      description: categorie.intro,
      alternates: { canonical: `/${categorie.slug}` },
      openGraph: { type: "website", title: `${titel} | ${HUB_NAAM}`, description: categorie.intro, url: `/${categorie.slug}` },
    };
  }
  const tool = vindTool(params.tool);
  const inhoud = inhoudVoorTool(params.tool);
  if (!tool || !inhoud) return {};
  return {
    title: inhoud.seo.title,
    description: inhoud.seo.description,
    alternates: { canonical: `/${tool.slug}` },
    openGraph: {
      type: "website",
      title: inhoud.seo.title,
      description: inhoud.seo.description,
      url: `/${tool.slug}`,
    },
  };
}

export default async function ToolPagina({ params }) {
  const afteller = IS_EN ? null : vindAfteller(params.tool);
  if (afteller) {
    await verversNaMiddernacht();
    return <AftelPagina afteller={afteller} />;
  }

  const categorie = vindCategorie(params.tool);
  if (categorie) return <Storefront categorie={categorie} />;

  const tool = vindTool(params.tool);
  const inhoud = inhoudVoorTool(params.tool);
  const toolCategorie = CATEGORIEEN.find((c) => c.id === tool.categorieId) ?? null;
  if (!tool || !inhoud) notFound();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: inhoud.faq.map((f) => ({
      "@type": "Question",
      name: f.v,
      acceptedAnswer: { "@type": "Answer", text: platteTekst(f.a) },
    })),
  };
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.naam,
    description: inhoud.seo.description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    inLanguage: LOCALE,
  };

  return (
    <main>
      <RecentTracker toolId={tool.templateId ?? tool.id} />
      <Broodkruimel
        items={[
          { naam: HUB_NAAM, href: "/" },
          ...(toolCategorie ? [{ naam: toolCategorie.titel, href: `/${toolCategorie.slug}` }] : []),
          { naam: tool.naam },
        ]}
      />

      <section className="tool-hero">
        <h1>{inhoud.seo.h1}</h1>
        <p>{inhoud.seo.intro}</p>
      </section>

      {tool.eigenComponent === "RegenTimingTool" ? (
        <RegenTimingTool />
      ) : tool.eigenComponent === "ParapluTool" ? (
        <ParapluTool />
      ) : tool.inputType === "route" ? (
        <FietsTool />
      ) : (
        <LocatieTool toolId={tool.id} variantId={tool.templateId ?? null} />
      )}

      <div className="feedback-rij">
        <StemPeiling toolId={tool.id} />
        <DeelKnop />
      </div>
      <AdSlot plek="onder-tool" />
      <AdviesBlok affiliate={tool.affiliate} toolId={tool.id} />

      <section className="seotekst">
        {/* Varianten (jas, korte-broek, t-shirt) hebben bewust nog geen
            stadpagina's (backlog: uitrollen zodra ze ranken); de lijst
            tonen zou twaalf 404-links opleveren. Zodra de stad-uitrol
            er komt, kan deze conditie weg. */}
        {!tool.templateId && (
          <details className="stadlijst boven">
            <summary>{tool.navLabel} per stad</summary>
            <p>Direct beginnen met je eigen plaats vooraf ingevuld? Kies je stad:</p>
            <div className="stadlinks">
              {STEDEN.map((s) => (
                <Link key={s.slug} href={`/${tool.slug}/${s.slug}`}>
                  {stadAnker(tool, s.naam)}
                </Link>
              ))}
            </div>
          </details>
        )}

        {inhoud.blokken.map((b) => (
          <div key={b.kop}>
            <h2>{b.kop}</h2>
            <p><TekstMetLinks tekst={b.tekst} /></p>
          </div>
        ))}

        <h2>Veelgestelde vragen</h2>
        {inhoud.faq.map((f) => (
          <details key={f.v} className="faq-item">
            <summary><h3>{f.v}</h3></summary>
            <p><TekstMetLinks tekst={f.a} /></p>
          </details>
        ))}
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      {tool.bijgewerkt && (
        <p className="bijgewerkt-regel">
          {S.bijgewerkt(
            new Intl.DateTimeFormat(LOCALE === "en" ? "en-GB" : "nl-NL", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }).format(new Date(tool.bijgewerkt))
          )}
        </p>
      )}
      <GerelateerdBlok toolId={tool.templateId ?? tool.id} />
    </main>
  );
}
