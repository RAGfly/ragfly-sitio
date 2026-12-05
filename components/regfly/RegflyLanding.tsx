import { textoRegfly, datosRegfly, areasRegfly } from "../../content/regfly-i18n";import { useLocale } from "next-intl";import Image from 'next/image';
import Link from 'next/link';
import { FAQ, MARCA, POR_QUE_NO_BASTA, SUPERFICIES, VIGENTE } from '../../content/regfly';
import type { Area } from '../../content/regfly-areas';
import { URL_LOGIN_REGFLY, URL_REGISTRO_REGFLY } from '../../lib/host';
import { BlurIn } from '../sections/shared';
import { ChatAnimado } from './ChatAnimado';
import { HeroFondo } from './HeroFondo';
import { ConvergenciaAnimada, EscaleraAnimada, PreflightAnimado, VigenteAnimado } from './Instrumentos';
import { ListaEspera } from './ListaEspera';
import { Cabecera, EstadoChip, Pie, RAGFLY } from './Marco';
import { Escalonado, Item } from './Movimiento';

function Seccion({
  id,
  eyebrow,
  titulo,
  children,
  oscura = false






}: {id?: string;eyebrow?: string;titulo: string;children: React.ReactNode;oscura?: boolean;}) {
  return (
    <section id={id} className={`relative rf-corte overflow-hidden px-6 md:px-12 py-16 md:py-24 ${oscura ? 'bg-slm-dark text-white' : ''}`}>
      <div className="max-w-[1100px] mx-auto">
        {eyebrow &&
        <p className={`font-[family-name:var(--font-dato)] text-xs md:text-sm tracking-[0.04em] mb-3 ${oscura ? 'text-white/60' : 'text-slm-brand-dark'}`}>
            {eyebrow}
          </p>
        }
        <BlurIn as="h2" className="font-helvetica-neue font-medium text-2xl md:text-4xl tracking-[-0.02em] leading-tight text-balance max-w-3xl">
          {titulo}
        </BlurIn>
        <span className="rf-eje mt-5 mb-10" aria-hidden="true" />
        {children}
      </div>
    </section>);

}

function Hero() {const regflyLocale = useLocale();
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-slm-light via-white to-white">
      <HeroFondo />
      <div className="relative z-10 max-w-[900px] mx-auto px-6 md:px-12 pt-20 md:pt-28 pb-20 md:pb-28 text-center flex flex-col items-center gap-6">
        <BlurIn as="p" className="inline-flex rounded-full bg-white/80 backdrop-blur-md border border-slm-dark/10 px-4 py-1.5 font-[family-name:var(--font-dato)] text-xs md:text-sm tracking-[0.04em] text-slm-dark/80">
          {textoRegfly(regflyLocale, MARCA.atributos)}
        </BlurIn>
        <BlurIn as="h1" className="font-helvetica-neue font-medium text-4xl md:text-6xl tracking-[-0.03em] leading-[1.06] text-balance text-slm-dark">
          {textoRegfly(regflyLocale, MARCA.titular)}
        </BlurIn>
        <BlurIn delay={0.04} as="p" className="font-helvetica-neue font-medium text-lg md:text-2xl text-slm-brand-dark tracking-[-0.01em]">{textoRegfly(regflyLocale, MARCA.cobertura)}</BlurIn>
        <BlurIn delay={0.08} as="p" className="font-helvetica-neue text-base md:text-xl text-slm-dark/85 max-w-2xl text-balance leading-relaxed">{textoRegfly(regflyLocale, MARCA.apoyo)}</BlurIn>
        <BlurIn delay={0.3} className="flex flex-col sm:flex-row items-center gap-3 pt-4">
          <a href={URL_REGISTRO_REGFLY} className="rf-boton bg-slm-dark text-white px-7 py-3 rounded-full font-medium text-base hover:opacity-90 transition-opacity">{textoRegfly(regflyLocale, "Crear cuenta gratis")}

          </a>
          <a href="#conecta" className="rf-boton border border-slm-dark text-slm-dark px-7 py-3 rounded-full font-medium text-base hover:bg-white transition-colors">{textoRegfly(regflyLocale, "Conecta tu IA")}

          </a>
        </BlurIn>
      </div>
    </div>);

}

function Ejemplo() {const regflyLocale = useLocale();
  return (
    <Seccion id="ejemplo" eyebrow={textoRegfly(regflyLocale, "As\xED responde")} titulo={textoRegfly(regflyLocale, "Una pregunta, la norma y el art\xEDculo que la respaldan.")}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] gap-10 lg:gap-14 items-center">
        <div className="flex flex-col gap-3">
          <ChatAnimado />
          <p className="text-sm text-slm-gray text-center lg:text-left">{textoRegfly(regflyLocale, "Ejemplo ilustrativo")}</p>
        </div>
        <div className="flex flex-col gap-5 text-base text-slm-dark leading-relaxed">
          <p>{textoRegfly(regflyLocale, "La ley fija la obligaci\xF3n de informar; el canal lo fija la norma de la CMF: se env\xEDan por CMF Supervisa, el canal \xFAnico que establece la NCG 515.")}

          </p>
          <ol className="flex flex-col gap-3 text-sm md:text-base">
            <li className="flex gap-3 border-t border-slm-dark/12 pt-3">
              <span className="font-[family-name:var(--font-dato)] text-xs text-slm-brand-dark pt-1 shrink-0">{textoRegfly(regflyLocale, "1 \xB7 LEY")}</span>
              <span>{textoRegfly(regflyLocale, "Ley 18.045 de Mercado de Valores: la obligaci\xF3n de informar hechos esenciales.")}</span>
            </li>
            <li className="flex gap-3 border-t border-slm-dark/12 pt-3">
              <span className="font-[family-name:var(--font-dato)] text-xs text-slm-brand-dark pt-1 shrink-0">{textoRegfly(regflyLocale, "2 \xB7 CMF")}</span>
              <span>{textoRegfly(regflyLocale, "Norma de Car\xE1cter General N\xB0 515 de la CMF y su documento de preguntas frecuentes.")}</span>
            </li>
          </ol>
        </div>
      </div>
      <figure className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        <figcaption className="text-base md:text-lg text-slm-gray leading-relaxed">{textoRegfly(regflyLocale, "Una respuesta puede reunir fuentes de distintos niveles: la ley, el reglamento y la norma del regulador. El esquema es ilustrativo; las fuentes y citas dependen de cada consulta.")}


        </figcaption>
        <picture>
          <source media="(max-width: 639px)" srcSet={`/design/regfly-tres-normas-movil${regflyLocale === "es" ? "" : `.${regflyLocale}`}.svg`} />
          <Image
            src={`/design/regfly-tres-normas-una-respuesta${regflyLocale === "es" ? "" : `.${regflyLocale}`}.svg`}
            alt={textoRegfly(regflyLocale, "Ejemplo conceptual de una ley, un reglamento y una norma del regulador que aportan fuentes a una respuesta.")}
            width={960}
            height={520}
            className="w-full h-auto rounded-xl" />

        </picture>
      </figure>
    </Seccion>);

}

function Tarjetas({ items, columnas = 3 }: {items: readonly {t: string;d: string;}[];columnas?: 1 | 3;}) {
  return (
    <Escalonado className={`grid grid-cols-1 gap-5 ${columnas === 3 ? 'md:grid-cols-3' : ''}`}>
      {items.map((it) =>
      <Item key={it.t} className="rounded-2xl border border-slm-dark/10 bg-white p-6 flex flex-col gap-3">
          <h3 className="font-helvetica-neue font-semibold text-lg text-slm-dark">{it.t}</h3>
          <p className="text-base text-slm-gray leading-relaxed">{it.d}</p>
        </Item>
      )}
    </Escalonado>);

}

// JSON-LD propio de REGfly (el de RAGfly no se hereda en este host).
const jsonLd = (locale: string) => ({
  '@context': 'https://schema.org',
  '@graph': [
  {
    '@type': 'Organization',
    name: 'REGfly',
    alternateName: 'REGfly, by RAGfly',
    url: 'https://www.regfly.ai/cl',
    parentOrganization: { '@type': 'Organization', name: 'RAGfly', url: RAGFLY }
  },
  {
    '@type': 'FAQPage',
    inLanguage: locale,
    mainEntity: datosRegfly(locale, FAQ).map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  }]

});

// `areas` llega ya combinada con lo publicado en producción (lib/areas-regfly.ts).
const MAX_ORGANISMOS_PORTADA = 6;

export function RegflyLanding({ areas }: {areas: Area[];}) {const regflyLocale = useLocale();
  return (
    <main className="regfly flex flex-col min-h-full">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(regflyLocale)) }} />
      <Cabecera />
      <Hero />

      <Ejemplo />

      <Seccion titulo={textoRegfly(regflyLocale, "Por qu\xE9 no basta tu IA sola")} eyebrow={textoRegfly(regflyLocale, "El problema")}>
        <Tarjetas items={datosRegfly(regflyLocale, POR_QUE_NO_BASTA)} />
      </Seccion>

      <Seccion id="vigente" eyebrow={textoRegfly(regflyLocale, "Vigente")} titulo={textoRegfly(regflyLocale, "La normativa que rige hoy, no la que recordaba el modelo.")}>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-8 lg:gap-12 items-start">
          <VigenteAnimado />
          <Tarjetas items={datosRegfly(regflyLocale, VIGENTE)} columnas={1} />
        </div>
      </Seccion>

      <Seccion id="preciso" eyebrow={textoRegfly(regflyLocale, "Preciso")} titulo={textoRegfly(regflyLocale, "Cita la norma superior primero.")}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          <p className="text-base md:text-lg text-slm-gray leading-relaxed">{textoRegfly(regflyLocale, "Las normas no pesan igual. REGfly las ordena por jerarqu\xEDa y, cuando dos se contradicen, cita primero la de mayor rango y despu\xE9s la instrucci\xF3n del regulador. Cada respuesta lleva la norma y el art\xEDculo.")}


          </p>
          <EscaleraAnimada />
        </div>
        <p className="mt-8 text-sm text-slm-gray max-w-2xl">{textoRegfly(regflyLocale, "En una segunda fase se suma de la ley al dictamen: dict\xE1menes, oficios, sanciones y sentencias.")}

        </p>
      </Seccion>

      <Seccion eyebrow={textoRegfly(regflyLocale, "Preflight")} titulo={textoRegfly(regflyLocale, "Si no est\xE1 respaldado, no responde.")} oscura>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] gap-10 lg:gap-14 items-center">
          <p className="text-lg text-white/80 max-w-xl leading-relaxed">{textoRegfly(regflyLocale, "Antes de contestar, REGfly comprueba que el corpus acredita la respuesta. Si tu pregunta queda fuera de la cobertura o no hay respaldo, te lo dice. Prefiere abstenerse a inventar.")}


          </p>
          <PreflightAnimado />
        </div>
      </Seccion>

      <Seccion id="cobertura" eyebrow={textoRegfly(regflyLocale, "Cobertura")} titulo={textoRegfly(regflyLocale, "Lo que cubrimos, con su estado real.")}>
        <Escalonado className="flex flex-col gap-3">
          {areasRegfly(regflyLocale, areas).map((a) =>
          <Item key={a.slug} className="rounded-2xl border border-slm-dark/10 bg-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-helvetica-neue font-semibold text-lg text-slm-dark">
                  <Link href={`/cl/${a.slug}`} className="hover:text-slm-brand-dark">{a.nombre}</Link>
                </h3>
                <p className="text-sm text-slm-gray">
                  {a.supervisores.slice(0, MAX_ORGANISMOS_PORTADA).map((s, i) =>
                <span key={s.slug}>
                      {i > 0 && ' · '}
                      <Link href={`/cl/${a.slug}/${s.slug}`} className="hover:text-slm-brand-dark underline-offset-4 hover:underline">{s.sigla ?? s.nombre}</Link>
                    </span>
                )}
                  {a.supervisores.length > MAX_ORGANISMOS_PORTADA &&
                <span>{' · '}<Link href={`/cl/${a.slug}`} className="hover:text-slm-brand-dark underline underline-offset-4">{textoRegfly(regflyLocale, "ver todos")}</Link></span>
                }
                </p>
              </div>
              <span className="self-start sm:self-auto"><EstadoChip estado={a.estado} /></span>
            </Item>
          )}
        </Escalonado>
        <p className="mt-6"><Link href="/cl/cobertura" className="font-medium text-slm-brand-dark underline underline-offset-4 hover:text-slm-dark">{textoRegfly(regflyLocale, "Ver todo lo que hoy se puede consultar")}</Link></p>
        <p className="mt-6 text-sm text-slm-gray max-w-2xl">{textoRegfly(regflyLocale, "Disponible es lo que hoy puedes consultar. Próximamente es lo que estamos por cargar.")}


        </p>
      </Seccion>

      <Seccion eyebrow={textoRegfly(regflyLocale, "Con tus documentos")} titulo={textoRegfly(regflyLocale, "Cruza la normativa con tus propios documentos.")}>
        <p className="text-base md:text-lg text-slm-gray max-w-2xl leading-relaxed">{textoRegfly(regflyLocale, "REGfly funciona junto a")}
          {' '}
          <a href={RAGFLY} className="text-slm-brand-dark underline underline-offset-4 hover:opacity-80">{textoRegfly(regflyLocale, "RAGfly - Privado")}

          </a>{textoRegfly(regflyLocale, ", el servicio de RAG de tus documentos. Tu agente consulta ambos con un solo servidor MCP.")}

        </p>
        <div className="mt-10">
          <ConvergenciaAnimada />
        </div>
      </Seccion>

      <Seccion id="conecta" eyebrow={textoRegfly(regflyLocale, "Conecta tu IA")} titulo={textoRegfly(regflyLocale, "Una misma consulta, por donde ya trabajas.")}>
        <Escalonado className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {datosRegfly(regflyLocale, SUPERFICIES).map((s) =>
          <Item key={s.t} className="rounded-2xl border border-slm-dark/10 bg-white p-5 flex flex-col gap-2">
              <h3 className="font-[family-name:var(--font-dato)] text-sm tracking-[0.04em] text-slm-brand-dark">{s.t}</h3>
              <p className="text-sm text-slm-gray leading-relaxed">{s.d}</p>
            </Item>
          )}
        </Escalonado>
        <p className="mt-8 text-base text-slm-dark">{textoRegfly(regflyLocale, "Usa tu cuenta RAGfly.")}
          {' '}
          <a href={`${RAGFLY}/build`} className="text-slm-brand-dark underline underline-offset-4 hover:opacity-80">{textoRegfly(regflyLocale, "Gu\xEDas de integraci\xF3n")}

          </a>
        </p>
      </Seccion>

      <Seccion id="planes" eyebrow={textoRegfly(regflyLocale, "Planes")} titulo={textoRegfly(regflyLocale, "Desde Free.")}>
        <p className="text-base md:text-lg text-slm-gray max-w-2xl leading-relaxed">{textoRegfly(regflyLocale, 'Los planes de pago se contratarán próximamente. Sus cupos mensuales son compartidos por la organización. Los precios son más IVA; el impuesto y el total se muestran al pagar.')}</p>
        <p className="mt-4 text-base text-slm-gray max-w-2xl leading-relaxed">{textoRegfly(regflyLocale, 'Cada plan trae dos cupos: RAG Agéntico, preguntas que REGfly responde con su cita por chat, MCP o API; y Retrieve Básico, búsquedas en la normativa cuya respuesta redacta tu propio agente.')}</p>
        <ul className="mt-4 space-y-2 text-base text-slm-gray">
          <li>{textoRegfly(regflyLocale, 'Free: 4 preguntas de RAG Agéntico y 25 búsquedas de Retrieve Básico por persona al mes.')}</li>
          <li>{textoRegfly(regflyLocale, 'Starter: USD 9 al mes · RAG Agéntico: 25 preguntas · Retrieve Básico: 250 búsquedas.')}</li>
          <li>{textoRegfly(regflyLocale, 'Growth: USD 39 al mes · RAG Agéntico: 100 preguntas · Retrieve Básico: 1.000 búsquedas.')}</li>
          <li>{textoRegfly(regflyLocale, 'Scale: USD 149 al mes · RAG Agéntico: 400 preguntas · Retrieve Básico: 4.000 búsquedas.')}</li>
          <li>{textoRegfly(regflyLocale, 'Business: USD 590 al mes · RAG Agéntico: 2.000 preguntas · Retrieve Básico: 20.000 búsquedas.')}</li>
        </ul>
      </Seccion>

      <Seccion id="faq" eyebrow={textoRegfly(regflyLocale, "Preguntas frecuentes")} titulo={textoRegfly(regflyLocale, "Lo que m\xE1s nos preguntan.")}>
        <Escalonado className="flex flex-col gap-3 max-w-3xl">
          {datosRegfly(regflyLocale, FAQ).map((f) =>
          <Item as="details" key={f.q} className="group rounded-2xl border border-slm-dark/10 bg-white px-6 py-4">
              <summary className="cursor-pointer list-none font-helvetica-neue font-medium text-lg text-slm-dark flex justify-between gap-4">
                {f.q}
                <span className="text-slm-brand-dark group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
              </summary>
              <p className="pt-3 text-base text-slm-gray leading-relaxed">{f.a}</p>
            </Item>
          )}
        </Escalonado>
      </Seccion>

      <Seccion id="acceso" eyebrow={textoRegfly(regflyLocale, "Acceso")} titulo={textoRegfly(regflyLocale, "Crea tu cuenta y consulta la normativa.")}>
        <p className="text-base md:text-lg text-slm-gray max-w-2xl leading-relaxed mb-6">{textoRegfly(regflyLocale, "Reg\xEDstrate gratis o entra con tu cuenta RAGfly. Estamos abriendo por \xE1reas: si quieres que te avisemos cuando se abra la tuya, deja tu correo.")}

        </p>
        <div className="flex flex-wrap items-center gap-5 mb-8">
          <a href={URL_REGISTRO_REGFLY} className="rf-boton inline-flex bg-slm-dark text-white px-7 py-3 rounded-full font-medium text-base hover:opacity-90 transition-opacity">{textoRegfly(regflyLocale, "Crear cuenta gratis")}

          </a>
          <a href={URL_LOGIN_REGFLY} className="text-base font-medium text-slm-dark hover:opacity-70 transition-opacity">{textoRegfly(regflyLocale, "Iniciar sesi\xF3n")}

          </a>
        </div>
        <ListaEspera />
      </Seccion>

      <Pie />
    </main>);

}
