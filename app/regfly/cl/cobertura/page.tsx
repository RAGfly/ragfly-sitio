import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { textoRegfly } from '../../../../content/regfly-i18n';
import { AVISO_LEGAL } from '../../../../content/regfly-areas';
import { Cabecera, Pie } from '../../../../components/regfly/Marco';
import { cargarCobertura } from '../../../../lib/cobertura-regfly';
import { esHostRegfly, URL_REGISTRO_REGFLY } from '../../../../lib/host';
import '../../regfly.css';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: `${textoRegfly(locale, "Cobertura: lo que hoy puedes consultar")} | REGfly`,
    description: textoRegfly(locale, "Áreas regulatorias, organismos y tipos de documento que REGfly Chile tiene cargados y consultables."),
    alternates: { canonical: '/cl/cobertura' }
  };
}

// La lista sale del corpus publicado (lib/cobertura-regfly.ts), no se escribe a mano: es la misma que
// resume el correo de bienvenida. Las rutas internas /regfly/* solo existen para el host de REGfly.
export default async function PaginaCobertura() {
  const regflyLocale = await getLocale();
  if (!esHostRegfly((await headers()).get('host'))) notFound();
  const workspaces = await cargarCobertura('CL');
  return (
    <main className="regfly flex flex-col min-h-full">
      <Cabecera base="/cl" />
      <div className="px-6 md:px-12 py-16 md:py-24">
        <div className="max-w-[900px] mx-auto">
          <nav aria-label={textoRegfly(regflyLocale, "Ruta")} className="font-[family-name:var(--font-dato)] text-xs md:text-sm tracking-[0.04em] text-slm-gray mb-6">
            <Link href="/cl" className="hover:text-slm-brand-dark">{textoRegfly(regflyLocale, "REGfly Chile")}</Link> /{' '}
            <Link href="/cl#cobertura" className="hover:text-slm-brand-dark">{textoRegfly(regflyLocale, "Cobertura")}</Link>
          </nav>
          <h1 className="font-helvetica-neue font-medium text-4xl md:text-6xl tracking-[-0.03em] leading-[1.06] text-balance text-slm-dark">{textoRegfly(regflyLocale, "Cobertura de REGfly Chile")}</h1>
          <p className="mt-6 text-lg md:text-xl text-slm-dark/85 leading-relaxed max-w-2xl">{textoRegfly(regflyLocale, "Lo que hoy está cargado y puedes consultar: áreas regulatorias, organismos y tipos de documento. La lista se actualiza a medida que crece el corpus.")}</p>

          {workspaces ?
          <>
              <ul className="mt-8 flex flex-wrap gap-2">
                {workspaces.map((w) =>
              <li key={w.slug}>
                    <a href={`#${w.slug}`} className="inline-block rounded-full border border-slm-dark/15 bg-white px-4 py-1.5 text-sm text-slm-dark hover:border-slm-brand-dark hover:text-slm-brand-dark">{w.nombre}</a>
                  </li>
              )}
              </ul>
              {workspaces.map((w) =>
            <section key={w.slug} id={w.slug} className="mt-14 scroll-mt-24">
                  <h2 className="font-helvetica-neue font-medium text-2xl md:text-3xl tracking-[-0.02em] text-slm-dark">{w.nombre}</h2>
                  {w.areas.length > 0 &&
              <>
                      <h3 className="mt-6 mb-3 font-[family-name:var(--font-dato)] text-xs md:text-sm tracking-[0.04em] uppercase text-slm-gray">{textoRegfly(regflyLocale, "Organismos y áreas")}</h3>
                      <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
                        {w.areas.map((a) =>
                  <li key={a} className="border-l-2 border-slm-brand pl-4 text-base text-slm-dark">{a}</li>
                  )}
                      </ul>
                    </>
              }
                  {w.tipos_documento.length > 0 &&
              <p className="mt-6 text-base text-slm-gray leading-relaxed">
                      <span className="font-semibold text-slm-dark">{textoRegfly(regflyLocale, "Tipos de documento")}:</span>{' '}
                      {w.tipos_documento.join(', ')}, {textoRegfly(regflyLocale, "entre otros")}.
                    </p>
              }
                </section>
            )}
            </> :

          <p className="mt-10 rounded-2xl border border-slm-dark/10 bg-white p-6 text-base text-slm-dark">{textoRegfly(regflyLocale, "No pudimos cargar la lista en este momento. Vuelve a intentarlo en unos minutos.")}</p>
          }

          <div className="mt-14 flex flex-wrap gap-3">
            <a href={URL_REGISTRO_REGFLY} className="rf-boton bg-slm-dark text-white px-7 py-3 rounded-full font-medium text-base hover:opacity-90 transition-opacity">{textoRegfly(regflyLocale, "Crear cuenta gratis")}</a>
            <Link href="/cl#cobertura" className="rf-boton border border-slm-dark text-slm-dark px-7 py-3 rounded-full font-medium text-base hover:bg-white transition-colors">{textoRegfly(regflyLocale, "Ver el estado de cada área")}</Link>
          </div>
          <p className="mt-10 text-sm text-slm-gray">{textoRegfly(regflyLocale, AVISO_LEGAL)}</p>
        </div>
      </div>
      <Pie />
    </main>);
}
