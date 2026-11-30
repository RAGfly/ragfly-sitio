import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter, Zalando_Sans, Zalando_Sans_Expanded, Montserrat_Alternates } from "next/font/google";
import { GoogleAcquisition } from '../lib/GoogleAcquisition'
import { Analytics } from "@vercel/analytics/next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { headers } from "next/headers";
import "./globals.css";
import { esHostRegfly, URL_REGFLY } from "../lib/host";
import { textoRegfly } from "../content/regfly-i18n";
import { bajadaPlan, cargarCatalogo, cuposPlan, type Catalogo } from "../lib/catalogo-planes";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const zalando = Zalando_Sans_Expanded({
  variable: "--font-dato",
  subsets: ["latin"],
});

const zalandoMarketing = Zalando_Sans({
  variable: "--font-marketing-enfasis", subsets: ["latin"], style: ["italic"], weight: ["600"],
});

const montserrat = Montserrat_Alternates({
  variable: "--font-interfaz",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// REGfly (regfly.ai) comparte este despliegue: su metadata y su shell van aparte
// para no heredar el JSON-LD, las analíticas ni el idioma de RAGfly.
const METADATA_REGFLY: Metadata = {
  metadataBase: new URL(URL_REGFLY),
  title: "REGfly, by RAGfly — Que tu IA responda con la normativa vigente",
  description:
    "Normativa chilena vigente, de la ley a la circular de cada regulador, con cita a la norma y al artículo. Simple, vigente y preciso.",
  alternates: { canonical: "/cl" },
  openGraph: {
    type: "website",
    siteName: "REGfly",
    url: `${URL_REGFLY}/cl`,
    locale: "es_CL",
    title: "REGfly, by RAGfly — Que tu IA responda con la normativa vigente",
    description: "Nosotros la mantenemos al día. Tú la consultas, con cita a la norma y al artículo.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  if (esHostRegfly((await headers()).get("host"))) {
    const locale = await getLocale();
    return {
      ...METADATA_REGFLY,
      title: textoRegfly(locale, "REGfly, by RAGfly — Que tu IA responda con la normativa vigente"),
      description: textoRegfly(locale, "Normativa chilena vigente, de la ley a la circular de cada regulador, con cita a la norma y al artículo. Simple, vigente y preciso."),
      openGraph: {
        ...METADATA_REGFLY.openGraph,
        locale,
        title: textoRegfly(locale, "REGfly, by RAGfly — Que tu IA responda con la normativa vigente"),
        description: textoRegfly(locale, "Nosotros la mantenemos al día. Tú la consultas, con cita a la norma y al artículo."),
      },
    };
  }
  const t = await getTranslations("metadata");
  const locale = await getLocale();
  return {
    metadataBase: new URL("https://ragfly.ai"),
    // Verificación de propiedad en Google Search Console (necesaria para la
    // verificación OAuth del conector de Google Drive: dominio autorizado).
    verification: {
      google: "jr4AtHP1EE0jv8mk9SF30S1AAarBbP_Fsh_qCNg7tQU",
    },
    title: t("title"),
    description: t("description"),
    keywords: t.raw("keywords") as string[],
    alternates: {
      canonical: "/",
      languages: {
        es: "/",
        en: "/",
        pt: "/",
        fr: "/",
        de: "/",
        "x-default": "/",
      },
    },
    openGraph: {
      type: "website",
      siteName: "RAGfly",
      url: "https://ragfly.ai",
      images: [{ url: `/opengraph-image?locale=${locale}`, width: 1200, height: 630, alt: t("imageAlt") }],
      title: t("title"),
      description: t("description"),
    },
    twitter: {
      card: "summary_large_image",
      images: [{ url: `/twitter-image?locale=${locale}`, width: 1200, height: 630, alt: t("imageAlt") }],
      title: t("title"),
      description: t("description"),
    },
  };
}

// JSON-LD: señales estructuradas para agentes y buscadores de IA.
// Mantener en español (mercado primario); los agentes lo parsean igual.
// Precios y cupos = GET /pagos/catalogo-publico (BD), vía lib/catalogo-planes.ts:
// las ofertas del JSON-LD se arman del catálogo vivo, no se escriben a mano.
// FAQ: copia comercial en comercial/comercial/RAGfly_FAQ.md (bloque A), sincronizada a mano.
// Vive en i18n (namespace `faq`, claves q0/a0…qN/aN + `total`) en los 5 idiomas,
// para que el FAQPage estructurado hable el mismo idioma que la página.
type FaqEntry = { q: string; a: string };

// Planes: catálogo vivo en el idioma de la página, con la misma bajada y los mismos
// cupos que la grilla (PricingSection), para que el OfferCatalog no quede en español.
type TextosPlanes = { titulo: string; aMedida: string; porMesCorto: string; otrosLimites: string; sub: (codigo: string) => string };

// SoftwareApplication shares its description with the home metadata; capabilities use `jsonLd`.
type TextosApp = { descripcion: string; funciones: string[] };

const buildJsonLd = (faq: FaqEntry[], catalogo: Catalogo, locale: string, tp: TextosPlanes, app: TextosApp) => {
  const precios = catalogo.planes
    .map((plan) => plan.precio_mensual_usd)
    .filter((precio): precio is number => precio != null);
  return ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://ragfly.ai/#organization",
      name: "RAGfly",
      url: "https://ragfly.ai",
      logo: "https://ragfly.ai/logo_4_3c.png",
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://ragfly.ai/#software",
      name: "RAGfly",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, macOS, Windows",
      url: "https://ragfly.ai",
      publisher: { "@id": "https://ragfly.ai/#organization" },
      description: app.descripcion,
      featureList: app.funciones,
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "USD",
        lowPrice: String(Math.min(...precios)),
        highPrice: String(Math.max(...precios)),
        offerCount: String(catalogo.planes.length),
      },
    },
    {
      "@type": "OfferCatalog",
      "@id": "https://ragfly.ai/#planes",
      name: `RAGfly — ${tp.titulo}`,
      itemListElement: catalogo.planes.map((plan) => {
        const bajada = bajadaPlan(plan, locale, tp.sub(plan.codigo_plan));
        if (plan.precio_mensual_usd == null)
          return { "@type": "Offer", name: plan.nombre, url: "https://ragfly.ai/#planes", description: bajada };
        const { principales, secundarios } = cuposPlan(catalogo, plan.codigo_plan, locale, tp);
        return { "@type": "Offer", name: plan.nombre, price: String(plan.precio_mensual_usd), priceCurrency: "USD", url: "https://ragfly.ai/#planes", description: `${bajada.replace(/\.?$/, ".")} ${principales.join(", ")}. ${tp.otrosLimites}: ${secundarios}.` };
      }),
    },
    {
      "@type": "FAQPage",
      "@id": "https://ragfly.ai/#faq",
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ],
  });
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (esHostRegfly((await headers()).get("host"))) {
    const locale = await getLocale();
    const messages = await getMessages();
    return (
      <html lang={locale} className={`${inter.variable} ${zalando.variable} ${montserrat.variable} ${zalandoMarketing.variable} h-full antialiased`}>
        <body className="min-h-full flex flex-col">
          <NextIntlClientProvider locale={locale} messages={messages}>
            {children}
          </NextIntlClientProvider>
          <Analytics />
        </body>
      </html>
    );
  }
  const locale = await getLocale();
  const messages = await getMessages();
  const tFaq = await getTranslations("faq");
  const tPlanes = await getTranslations("planes");
  const tJsonLd = await getTranslations("jsonLd");
  const tMetadata = await getTranslations("metadata");
  const jsonLd = buildJsonLd(
    Array.from({ length: Number(tFaq("total")) }, (_, i) => ({
      q: tFaq(`q${i}` as Parameters<typeof tFaq>[0]),
      a: tFaq(`a${i}` as Parameters<typeof tFaq>[0]),
    })),
    await cargarCatalogo(locale),
    locale,
    {
      titulo: tPlanes("eyebrow"),
      aMedida: tPlanes("aMedida"),
      porMesCorto: tPlanes("porMesCorto"),
      otrosLimites: tPlanes("limitesSecundarios"),
      sub: (codigo) => tPlanes(`sub${codigo}` as Parameters<typeof tPlanes>[0]),
    },
    { descripcion: tMetadata("description"), funciones: tJsonLd.raw("funciones") as string[] },
  );

  return (
    <html lang={locale} className={`${inter.variable} ${zalando.variable} ${montserrat.variable} ${zalandoMarketing.variable} h-full antialiased`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* llmstxt.org: anuncia el catálogo para crawlers de IA */}
        <link rel="alternate" type="text/plain" title="LLMs.txt" href="https://ragfly.ai/llms.txt" />
        <link rel="alternate" type="text/plain" title="LLMs-full.txt" href="https://ragfly.ai/llms-full.txt" />
        <link rel="alternate" type="application/json" title="AI Agent Catalog" href="https://ragfly.ai/agents.json" />
      </head>
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
        {/* Medición sin cookies (Vercel Web Analytics): visitas, origen y utm_* de los avisos. No guarda identificadores en el navegador. */}
        <Analytics />
        <Suspense fallback={null}>
          <GoogleAcquisition locale={locale} />
        </Suspense>
      </body>
    </html>
  );
}
