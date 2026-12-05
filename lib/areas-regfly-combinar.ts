// Combina lo escrito a mano (texto descriptivo, preguntas) con lo publicado en producción
// (qué áreas y organismos se pueden consultar hoy). Función pura y sin imports en tiempo de
// ejecución: la usan las páginas, el mapa del sitio, la revisión diaria y las pruebas.
//
// Reglas (usuario, 2026-12-05; regu-Ragfly/docs/operacion/ACTUALIZAR_CONTENIDO_REGFLY.md):
//  - «Disponible» = hoy se puede consultar (el organismo tiene documentos en un área abierta).
//  - Lo escrito a mano que todavía no tiene documentos sigue visible como «Próximamente».
//  - Lo publicado que no tiene texto escrito aparece igual, con una frase genérica.

import type { Area, Supervisor } from '../content/regfly-areas'

export type WorkspacePublicado = { nombre: string; slug: string; areas: string[] }

export const TRAE_GENERICO = 'Normativa y documentos oficiales de este organismo.'
export const RESUMEN_GENERICO = 'Normativa y documentos oficiales de los organismos de esta área.'

export function slugRegfly(texto: string): string {
  return texto.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

/** «Servicio de Impuestos Internos (SII)» → { nombre: «Servicio de Impuestos Internos», sigla: «SII» }. */
export function partirNombre(publicado: string): { nombre: string; sigla?: string } {
  const m = publicado.match(/^(.*?)\s*\(([^()]+)\)\s*$/)
  if (!m) return { nombre: publicado.trim() }
  const sigla = m[2].trim()
  return { nombre: m[1].trim(), sigla: /^[\p{L}\d]{2,14}$/u.test(sigla) ? sigla : undefined }
}

const mismoOrganismo = (s: Supervisor, publicado: string) => {
  const p = partirNombre(publicado)
  const clave = slugRegfly(partirNombre(s.nombre).nombre)
  return clave === slugRegfly(p.nombre) || (!!s.sigla && !!p.sigla && slugRegfly(s.sigla) === slugRegfly(p.sigla))
}

export type Combinado = {
  areas: Area[]
  /** Organismos publicados que usan la frase genérica (no tienen texto propio). */
  organismosSinTexto: { area: string; organismo: string }[]
  /** Áreas publicadas que no tienen texto escrito (resumen ni preguntas). */
  areasSinTexto: string[]
  /** Escrito a mano cuyo estado de respaldo ya no coincide con lo publicado. */
  respaldoDesactualizado: string[]
}

/** `publicado` nulo = no se pudo leer producción: se muestra lo escrito a mano con su estado de respaldo. */
export function combinarAreas(manual: Area[], publicado: WorkspacePublicado[] | null): Combinado {
  if (!publicado) return { areas: manual, organismosSinTexto: [], areasSinTexto: [], respaldoDesactualizado: [] }
  const organismosSinTexto: Combinado['organismosSinTexto'] = []
  const areasSinTexto: string[] = []
  const respaldoDesactualizado: string[] = []
  const usados = new Set<string>()

  const areas: Area[] = manual.map((area) => {
    const ws = publicado.find((w) => w.slug === (area.workspace ?? area.slug))
    if (ws) usados.add(ws.slug)
    const pendientes = [...(ws?.areas ?? [])]
    const supervisores: Supervisor[] = area.supervisores.map((s) => {
      const i = pendientes.findIndex((p) => mismoOrganismo(s, p))
      if (i >= 0) pendientes.splice(i, 1)
      const estado = i >= 0 ? 'disponible' as const : 'proximamente' as const
      if (estado !== s.estado) respaldoDesactualizado.push(`${area.slug}/${s.slug}: ${s.estado} → ${estado}`)
      return { ...s, estado }
    })
    const slugs = new Set(supervisores.map((s) => s.slug))
    for (const p of pendientes) {
      const nuevo = organismoGenerico(p, slugs)
      supervisores.push(nuevo)
      organismosSinTexto.push({ area: area.slug, organismo: p })
    }
    const estado = supervisores.some((s) => s.estado === 'disponible') ? 'disponible' as const : 'proximamente' as const
    if (estado !== area.estado) respaldoDesactualizado.push(`${area.slug}: ${area.estado} → ${estado}`)
    return { ...area, estado, supervisores }
  })

  for (const ws of publicado) {
    if (usados.has(ws.slug)) continue
    areasSinTexto.push(ws.nombre)
    const slugs = new Set<string>()
    areas.push({
      slug: ws.slug, workspace: ws.slug, nombre: ws.nombre, estado: 'disponible',
      resumen: RESUMEN_GENERICO, preguntas: [],
      supervisores: ws.areas.map((p) => {
        organismosSinTexto.push({ area: ws.slug, organismo: p })
        return organismoGenerico(p, slugs)
      }),
    })
  }
  return { areas, organismosSinTexto, areasSinTexto, respaldoDesactualizado }
}

function organismoGenerico(publicado: string, slugs: Set<string>): Supervisor {
  const { nombre, sigla } = partirNombre(publicado)
  let slug = slugRegfly(nombre) || 'organismo'
  for (let n = 2; slugs.has(slug); n++) slug = `${slugRegfly(nombre)}-${n}`
  slugs.add(slug)
  return { slug, nombre, sigla, estado: 'disponible', trae: TRAE_GENERICO }
}
