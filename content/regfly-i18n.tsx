import { useLocale } from 'next-intl'
import en from './regfly-i18n/en.json'
import pt from './regfly-i18n/pt.json'
import fr from './regfly-i18n/fr.json'
import de from './regfly-i18n/de.json'
import type { Area } from './regfly-areas'

const catalogos: Record<string, Record<string, string>> = { en, pt, fr, de }

export function textoRegfly(locale: string, texto: string): string {
  if (locale === 'es') return texto
  return catalogos[locale]?.[texto] ?? en[texto as keyof typeof en] ?? texto
}

export function TextoRegfly({ texto }: { texto: string }) {
  return textoRegfly(useLocale(), texto)
}

export function areasRegfly(locale: string, areas: Area[]): Area[] {
  return areas.map((area) => ({
    ...area,
    nombre: textoRegfly(locale, area.nombre),
    resumen: textoRegfly(locale, area.resumen),
    preguntas: area.preguntas.map((p) => textoRegfly(locale, p)),
    supervisores: area.supervisores.map((s) => ({ ...s, nombre: s.slug === "ley-chile" ? textoRegfly(locale, s.nombre) : s.nombre, trae: textoRegfly(locale, s.trae) })),
  }))
}

export function datosRegfly<T>(locale: string, value: T): T {
  if (typeof value === 'string') return textoRegfly(locale, value) as T
  if (Array.isArray(value)) return value.map((v) => datosRegfly(locale, v)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [
      k, ['h', 'slug', 'sigla', 'estado', 'nombre', 'porMadre'].includes(k) ? v : datosRegfly(locale, v),
    ])) as T
  }
  return value
}
