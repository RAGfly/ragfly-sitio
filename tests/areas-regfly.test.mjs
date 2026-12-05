import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { AREAS } from '../content/regfly-areas.ts'
import { combinarAreas, partirNombre, TRAE_GENERICO } from '../lib/areas-regfly-combinar.ts'
import { revisar } from '../scripts/revisar-contenido-regfly.mjs'

const manual = [{
  slug: 'tributario', workspace: 'derecho-tributario', nombre: 'Derecho tributario', estado: 'proximamente',
  resumen: 'r', preguntas: ['p'],
  supervisores: [
    { slug: 'sii', nombre: 'Servicio de Impuestos Internos', sigla: 'SII', estado: 'proximamente', trae: 't' },
    { slug: 'aduanas', nombre: 'Servicio Nacional de Aduanas', sigla: 'Aduanas', estado: 'proximamente', trae: 't' },
  ],
}]
const publicado = [
  { nombre: 'Derecho tributario', slug: 'derecho-tributario', areas: ['Servicio de Impuestos Internos (SII)', 'Tesorería General de la República (TGR)'] },
  { nombre: 'Medio Ambiente', slug: 'medio-ambiente', areas: ['Dirección de Vialidad (MOP)', 'Municipalidades — Patentes comerciales'] },
]

test('el estado sale de lo publicado: con documentos, Disponible; escrito y sin documentos, Próximamente', () => {
  const c = combinarAreas(manual, publicado)
  const trib = c.areas[0]
  assert.equal(trib.estado, 'disponible')
  assert.deepEqual(trib.supervisores.map((s) => [s.slug, s.estado]), [
    ['sii', 'disponible'], ['aduanas', 'proximamente'], ['tesoreria-general-de-la-republica', 'disponible']])
  assert.equal(trib.supervisores[0].trae, 't')
  assert.equal(trib.supervisores[2].trae, TRAE_GENERICO)
  assert.equal(trib.supervisores[2].sigla, 'TGR')
})

test('un área publicada sin texto escrito aparece igual y queda anotada', () => {
  const c = combinarAreas(manual, publicado)
  const ma = c.areas[1]
  assert.equal(ma.slug, 'medio-ambiente')
  assert.equal(ma.estado, 'disponible')
  assert.deepEqual(ma.supervisores.map((s) => s.slug), ['direccion-de-vialidad', 'municipalidades-patentes-comerciales'])
  assert.deepEqual(c.areasSinTexto, ['Medio Ambiente'])
  assert.equal(c.organismosSinTexto.length, 3)
  assert.deepEqual(c.respaldoDesactualizado, ['tributario/sii: proximamente → disponible', 'tributario: proximamente → disponible'])
})

test('sin lectura de producción se muestra lo escrito, con su estado de respaldo', () => {
  assert.deepEqual(combinarAreas(manual, null).areas, manual)
})

test('la sigla solo se toma cuando es una palabra', () => {
  assert.deepEqual(partirNombre('Ley Chile (BCN)'), { nombre: 'Ley Chile', sigla: 'BCN' })
  assert.deepEqual(partirNombre('Secretarías de Salud (Autoridad Sanitaria)'), { nombre: 'Secretarías de Salud', sigla: undefined })
  assert.deepEqual(partirNombre('ChileCompra'), { nombre: 'ChileCompra' })
})

test('todo texto escrito a mano tiene sus cuatro traducciones', () => {
  const catalogos = Object.fromEntries(['en', 'pt', 'fr', 'de'].map((l) => [l, JSON.parse(readFileSync(new URL(`../content/regfly-i18n/${l}.json`, import.meta.url), 'utf8'))]))
  const r = revisar(AREAS, [], catalogos)
  assert.deepEqual(r.atender.filter(([t]) => t.startsWith('Textos sin traducción')), [])
})
