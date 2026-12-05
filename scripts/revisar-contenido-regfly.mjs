// Revisión del contenido de REGfly contra lo publicado en producción.
// Uso: node scripts/revisar-contenido-regfly.mjs [--json]
// Sale con 1 si hay algo que atender (lista en la salida), 2 si no se pudo leer producción.
// Procedimiento: regu-Ragfly/docs/operacion/ACTUALIZAR_CONTENIDO_REGFLY.md.
import { readFileSync } from 'node:fs'
import { AREAS } from '../content/regfly-areas.ts'
import { combinarAreas, TRAE_GENERICO, RESUMEN_GENERICO } from '../lib/areas-regfly-combinar.ts'

const PAIS = 'CL'
const base = process.env.RAGFLY_API_URL || 'https://api.ragfly.ai'

async function leerPublicado() {
  // La primera lectura tras un despliegue del backend puede tardar: se reintenta.
  for (let intento = 1; intento <= 3; intento++) {
    try {
      const r = await fetch(`${base}/regu/cobertura-publica?pais=${PAIS}`, { signal: AbortSignal.timeout(60000) })
      if (r.ok) {
        const ws = (await r.json()).workspaces ?? []
        if (ws.length) return ws
      }
    } catch { /* reintenta */ }
    await new Promise((ok) => setTimeout(ok, 5000))
  }
  return null
}

export function revisar(manual, publicado, catalogos) {
  const c = combinarAreas(manual, publicado)
  const textos = new Set([TRAE_GENERICO, RESUMEN_GENERICO])
  for (const a of manual) {
    textos.add(a.nombre); textos.add(a.resumen)
    a.preguntas.forEach((p) => textos.add(p))
    a.supervisores.forEach((s) => textos.add(s.trae))
  }
  for (const w of publicado) textos.add(w.nombre)
  const sinTraduccion = []
  for (const [locale, cat] of Object.entries(catalogos)) {
    for (const t of textos) if (!cat[t]?.trim()) sinTraduccion.push(`${locale}: ${t}`)
  }
  const atender = []
  if (c.areasSinTexto.length) atender.push(['Áreas publicadas sin texto escrito (falta resumen y preguntas en content/regfly-areas.ts)', c.areasSinTexto])
  if (c.respaldoDesactualizado.length) atender.push(['Estado de respaldo distinto de lo publicado (corregir `estado` en content/regfly-areas.ts)', c.respaldoDesactualizado])
  if (sinTraduccion.length) atender.push(['Textos sin traducción (content/regfly-i18n/)', sinTraduccion])
  const informar = []
  const proximos = c.areas.flatMap((a) => a.supervisores.filter((s) => s.estado === 'proximamente').map((s) => `${a.slug}/${s.slug}`))
  if (c.organismosSinTexto.length) informar.push(['Organismos publicados que usan la frase genérica', c.organismosSinTexto.map((o) => `${o.area}: ${o.organismo}`)])
  if (proximos.length) informar.push(['Escritos a mano que aún no tienen documentos (se muestran «Próximamente»)', proximos])
  return { atender, informar }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const publicado = await leerPublicado()
  if (!publicado) { console.error('No se pudo leer lo publicado en producción.'); process.exit(2) }
  const catalogos = Object.fromEntries(['en', 'pt', 'fr', 'de'].map((l) => [l, JSON.parse(readFileSync(new URL(`../content/regfly-i18n/${l}.json`, import.meta.url), 'utf8'))]))
  const r = revisar(AREAS, publicado, catalogos)
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 2))
  else {
    const pinta = (titulo, bloques) => { if (bloques.length) { console.log(`\n## ${titulo}`); for (const [t, items] of bloques) { console.log(`\n**${t}** (${items.length})`); items.forEach((i) => console.log(`- ${i}`)) } } }
    pinta('Por atender', r.atender); pinta('Para saber', r.informar)
    if (!r.atender.length) console.log('\nEl contenido del sitio coincide con lo publicado.')
  }
  process.exit(r.atender.length ? 1 : 0)
}
