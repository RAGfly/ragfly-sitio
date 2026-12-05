import { textoRegfly, areasRegfly } from "../../../../../content/regfly-i18n";import { getLocale } from "next-intl/server";import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AREAS, AVISO_LEGAL } from '../../../../../content/regfly-areas';
import { areasVigentes } from '../../../../../lib/areas-regfly';
import { Cabecera, EstadoChip, Pie } from '../../../../../components/regfly/Marco';
import { ListaEspera } from '../../../../../components/regfly/ListaEspera';
import { esHostRegfly, URL_REGISTRO_REGFLY } from '../../../../../lib/host';
import '../../../regfly.css';

type Props = {params: Promise<{area: string;supervisor: string;}>;};

// Un organismo recién publicado en producción existe aunque no esté escrito a mano.
export const dynamicParams = true;
export const generateStaticParams = () =>
AREAS.flatMap((a) => a.supervisores.map((s) => ({ area: a.slug, supervisor: s.slug })));

async function cargar(params: Props['params']) {
  const { area: areaSlug, supervisor: supSlug } = await params;
  const area = (await areasVigentes()).find((a) => a.slug === areaSlug);
  const sup = area?.supervisores.find((s) => s.slug === supSlug);
  return area && sup ? { area, sup } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const datos = await cargar(params);
  if (!datos) return {};
  const locale = await getLocale();
  const area = areasRegfly(locale, [datos.area])[0];
  const sup = area.supervisores.find((s) => s.slug === datos.sup.slug)!;
  return {
    title: `${sup.sigla ?? sup.nombre}: ${textoRegfly(locale, "normativa vigente para tu IA")} | REGfly`,
    description: `${sup.trae} ${textoRegfly(locale, "Con cita a la norma y al artículo. REGfly, by RAGfly.")}`,
    alternates: { canonical: `/cl/${area.slug}/${sup.slug}` }
  };
}

// Las rutas internas /regfly/* solo existen para el host de REGfly: en ragfly.ai responden 404.
export default async function PaginaSupervisor({ params }: Props) {const regflyLocale = await getLocale();
  if (!esHostRegfly((await headers()).get('host'))) notFound();
  const datos = await cargar(params);
  if (!datos) notFound();
  const area = areasRegfly(regflyLocale, [datos.area])[0];
  const sup = area.supervisores.find((s) => s.slug === datos.sup.slug)!;
  return (
    <main className="regfly flex flex-col min-h-full">
      <Cabecera base="/cl" />
      <div className="px-6 md:px-12 py-16 md:py-24">
        <div className="max-w-[900px] mx-auto">
          <nav aria-label={textoRegfly(regflyLocale, "Ruta")} className="font-[family-name:var(--font-dato)] text-xs md:text-sm tracking-[0.04em] text-slm-gray mb-6">
            <Link href="/cl" className="hover:text-slm-brand-dark">{textoRegfly(regflyLocale, "REGfly Chile")}</Link> /{' '}
            <Link href={`/cl/${area.slug}`} className="hover:text-slm-brand-dark">{area.nombre}</Link>
          </nav>
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="font-helvetica-neue font-medium text-4xl md:text-6xl tracking-[-0.03em] leading-[1.06] text-balance text-slm-dark">{sup.nombre}</h1>
            <EstadoChip estado={sup.estado} />
          </div>
          <p className="mt-6 text-lg md:text-xl text-slm-dark/85 leading-relaxed max-w-2xl">{sup.trae}</p>

          <h2 className="mt-14 mb-5 font-helvetica-neue font-medium text-2xl tracking-[-0.02em] text-slm-dark">{textoRegfly(regflyLocale, "C\xF3mo responde")}</h2>
          <ul className="flex flex-col gap-3 text-lg text-slm-dark">
            <li className="border-l-2 border-slm-brand pl-5">{textoRegfly(regflyLocale, "Cita la norma y el art\xEDculo.")}</li>
            <li className="border-l-2 border-slm-brand pl-5">{textoRegfly(regflyLocale, "Si hay conflicto, cita primero la norma superior: la ley antes que la instrucci\xF3n.")}</li>
            <li className="border-l-2 border-slm-brand pl-5">{textoRegfly(regflyLocale, "Marca lo derogado y guarda la fecha de vigencia y de t\xE9rmino.")}</li>
            <li className="border-l-2 border-slm-brand pl-5">{textoRegfly(regflyLocale, "Si no est\xE1 respaldado, no responde.")}</li>
          </ul>

          {sup.segundaFase &&
          <p className="mt-8 rounded-2xl bg-slm-light border border-slm-brand-light p-5 max-w-xl text-slm-dark">{textoRegfly(regflyLocale, "Esta fuente forma parte de la segunda fase: los casos concretos, de la ley al dictamen. La primera fase cubre la norma y las instrucciones generales de cada regulador.")}

          </p>
          }

          {sup.estado !== 'disponible' &&
          <div className="mt-12 rounded-2xl bg-slm-light border border-slm-brand-light p-6 max-w-xl">
              <h2 className="font-helvetica-neue font-semibold text-lg text-slm-dark mb-3">{textoRegfly(regflyLocale, "Av\xEDsame cuando abra") + " "}{sup.sigla ?? sup.nombre}</h2>
              <ListaEspera fuente={`regfly:cl:${area.slug}:${sup.slug}`} />
            </div>
          }
          <div className="mt-10 flex flex-wrap gap-3">
            <a href={URL_REGISTRO_REGFLY} className="rf-boton bg-slm-dark text-white px-7 py-3 rounded-full font-medium text-base hover:opacity-90 transition-opacity">{textoRegfly(regflyLocale, "Crear cuenta gratis")}</a>
            <Link href={`/cl/${area.slug}`} className="rf-boton border border-slm-dark text-slm-dark px-7 py-3 rounded-full font-medium text-base hover:bg-white transition-colors">{textoRegfly(regflyLocale, "Ver") + " "}{area.nombre}</Link>
          </div>
          <p className="mt-10 text-sm text-slm-gray">{textoRegfly(regflyLocale, AVISO_LEGAL)}</p>
        </div>
      </div>
      <Pie />
    </main>);

}
