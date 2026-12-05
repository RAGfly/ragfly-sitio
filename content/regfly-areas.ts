/**
 * Lo escrito a mano de la cobertura de REGfly Chile: texto descriptivo y preguntas de cada
 * área y organismo. QUÉ está disponible NO se escribe aquí: sale de lo publicado en producción
 * (lib/areas-regfly.ts → GET /regu/cobertura-publica). Las páginas leen `areasVigentes()`.
 *
 * Reglas (usuario, 2026-12-05; antes regía «Disponible solo tras la evaluación del área»):
 *  - «Disponible» = hoy se puede consultar. «Próximamente» = en el alcance, aún sin documentos.
 *  - `estado` aquí es solo el respaldo que se muestra si no se pudo leer producción; la
 *    revisión diaria (scripts/revisar-contenido-regfly.mjs) avisa si quedó distinto de la realidad.
 *  - Un área u organismo publicado que no esté en esta lista aparece igual, con frase genérica.
 *  - Sin cifras de documentos ni número de niveles. Sin «a la fecha X».
 *  - Todo texto nuevo lleva sus cuatro traducciones en content/regfly-i18n/ (lo exige la prueba).
 *
 * Procedimiento: regu-Ragfly/docs/operacion/ACTUALIZAR_CONTENIDO_REGFLY.md.
 */

export type Estado = 'disponible' | 'proximamente'

export const ETIQUETA_ESTADO: Record<Estado, string> = {
  disponible: 'Disponible',
  proximamente: 'Próximamente',
}

export type Supervisor = {
  slug: string
  nombre: string
  sigla?: string
  estado: Estado
  /** Qué trae, en una frase. Solo lo que el alcance de lanzamiento declara. */
  trae: string
  /** true = jurisprudencia propia del regulador (segunda fase). */
  segundaFase?: boolean
}

export type Area = {
  slug: string
  /** Slug del área publicada en producción a la que corresponde (si difiere de `slug`). */
  workspace?: string
  nombre: string
  estado: Estado
  /** Para quién y qué cubre, en una frase. */
  resumen: string
  /** Preguntas típicas, en lenguaje de quien consulta. */
  preguntas: string[]
  supervisores: Supervisor[]
}

const NORMA = 'Normas, circulares, resoluciones e instrucciones generales'

export const AREAS: Area[] = [
  {
    slug: 'tributario',
    workspace: 'derecho-tributario',
    nombre: 'Derecho tributario',
    estado: 'disponible',
    resumen: 'Impuestos, aduanas y cobranza: la ley y las instrucciones de cada servicio.',
    preguntas: [
      '¿Qué dice la ley y qué instruye el SII sobre este impuesto?',
      '¿Cuál es el procedimiento y el plazo que fija la circular?',
      '¿Qué responde el SII en sus preguntas frecuentes?',
    ],
    supervisores: [
      {
        slug: 'sii',
        nombre: 'Servicio de Impuestos Internos',
        sigla: 'SII',
        estado: 'disponible',
        trae: `${NORMA} del SII, con sus preguntas frecuentes.`,
      },
      {
        slug: 'aduanas',
        nombre: 'Servicio Nacional de Aduanas',
        sigla: 'Aduanas',
        estado: 'disponible',
        trae: `${NORMA} de Aduanas.`,
      },
      {
        slug: 'tesoreria',
        nombre: 'Tesorería General de la República',
        sigla: 'TGR',
        estado: 'disponible',
        trae: `${NORMA} de Tesorería.`,
      },
      {
        slug: 'tribunales-tributarios-aduaneros',
        nombre: 'Tribunales Tributarios y Aduaneros',
        estado: 'disponible',
        trae: 'Sentencias de los Tribunales Tributarios y Aduaneros.',
        segundaFase: true,
      },
    ],
  },
  {
    slug: 'trabajo-seguridad-social',
    workspace: 'trabajo-y-seguridad-social',
    nombre: 'Trabajo y seguridad social',
    estado: 'disponible',
    resumen: 'Relaciones laborales, previsión, salud y licencias: la ley y lo que instruye cada superintendencia.',
    preguntas: [
      '¿Qué exige el Código del Trabajo y qué precisa la Dirección del Trabajo?',
      '¿Cómo se tramita una licencia médica según SUSESO?',
      '¿Qué instruye la Superintendencia de Pensiones sobre las cotizaciones?',
    ],
    supervisores: [
      {
        slug: 'direccion-del-trabajo',
        nombre: 'Dirección del Trabajo',
        sigla: 'DT',
        estado: 'disponible',
        trae: `${NORMA} de la Dirección del Trabajo.`,
      },
      {
        slug: 'suseso',
        nombre: 'Superintendencia de Seguridad Social',
        sigla: 'SUSESO',
        estado: 'disponible',
        trae: `${NORMA} de SUSESO.`,
      },
      {
        slug: 'superintendencia-de-pensiones',
        nombre: 'Superintendencia de Pensiones',
        estado: 'disponible',
        trae: `${NORMA} de la Superintendencia de Pensiones.`,
      },
      {
        slug: 'superintendencia-de-salud',
        nombre: 'Superintendencia de Salud',
        estado: 'disponible',
        trae: `${NORMA} de la Superintendencia de Salud, incluidas las de licencias médicas y cotizaciones.`,
      },
    ],
  },
  {
    slug: 'empresa-mercados-consumo',
    workspace: 'empresa-mercados-y-consumo',
    nombre: 'Empresa, mercados y consumo',
    estado: 'disponible',
    resumen: 'Mercado de valores, libre competencia, consumo, ciberseguridad y prevención de lavado de activos.',
    preguntas: [
      '¿Qué obligaciones fija la ley y qué norma de carácter general las precisa?',
      '¿Qué exige la CMF a un emisor o a un regulado?',
      '¿Qué deben reportar las empresas en prevención de lavado de activos?',
    ],
    supervisores: [
      {
        slug: 'cmf',
        nombre: 'Comisión para el Mercado Financiero',
        sigla: 'CMF',
        estado: 'disponible',
        trae: `${NORMA} de la CMF.`,
      },
      {
        slug: 'sernac',
        nombre: 'Servicio Nacional del Consumidor',
        sigla: 'SERNAC',
        estado: 'disponible',
        trae: `${NORMA} del SERNAC.`,
      },
      {
        slug: 'fne',
        nombre: 'Fiscalía Nacional Económica',
        sigla: 'FNE',
        estado: 'disponible',
        trae: `${NORMA} de la Fiscalía Nacional Económica, como guías y directrices.`,
      },
      {
        slug: 'tdlc',
        nombre: 'Tribunal de Defensa de la Libre Competencia',
        sigla: 'TDLC',
        estado: 'disponible',
        trae: 'Sentencias y resoluciones del Tribunal de Defensa de la Libre Competencia.',
        segundaFase: true,
      },
      {
        slug: 'agencia-nacional-de-ciberseguridad',
        nombre: 'Agencia Nacional de Ciberseguridad',
        sigla: 'ANCI',
        estado: 'disponible',
        trae: `${NORMA} de la Agencia Nacional de Ciberseguridad.`,
      },
      {
        slug: 'uaf',
        nombre: 'Unidad de Análisis Financiero',
        sigla: 'UAF',
        estado: 'disponible',
        trae: `${NORMA} de la UAF sobre prevención de lavado de activos.`,
      },
    ],
  },
  {
    slug: 'legislacion',
    nombre: 'Legislación',
    estado: 'disponible',
    resumen: 'Las leyes que citan los reguladores, con su texto actualizado: la base que ordena todo lo demás.',
    preguntas: [
      '¿Qué dice el artículo de la ley que cita la circular?',
      '¿Esa norma sigue vigente o fue modificada o derogada?',
    ],
    supervisores: [
      {
        slug: 'ley-chile',
        nombre: 'Ley Chile (legislación citada por los reguladores)',
        estado: 'disponible',
        trae: 'Leyes, decretos con fuerza de ley y decretos ley que cada regulador lista como su legislación, con el texto actualizado.',
      },
    ],
  },
  {
    slug: 'compras-publicas',
    nombre: 'Compras públicas, desde el proveedor',
    estado: 'disponible',
    resumen: 'Lo que necesita una empresa que le vende al Estado.',
    preguntas: [
      '¿Qué exige la ley de compras públicas a un proveedor?',
      '¿Qué dice la directiva de ChileCompra sobre este trámite?',
    ],
    supervisores: [
      {
        slug: 'chilecompra',
        nombre: 'ChileCompra',
        estado: 'disponible',
        trae: 'Normas y directivas de ChileCompra desde el lado del proveedor.',
      },
      {
        slug: 'tribunal-de-contratacion-publica',
        nombre: 'Tribunal de Contratación Pública',
        estado: 'disponible',
        trae: 'Sentencias del Tribunal de Contratación Pública.',
        segundaFase: true,
      },
    ],
  },
  {
    slug: 'medio-ambiente',
    nombre: 'Medio Ambiente',
    estado: 'disponible',
    resumen: 'Evaluación ambiental, permisos sectoriales y fiscalización: lo que publican los organismos con competencia ambiental.',
    preguntas: [
      '¿Qué exige el Servicio de Evaluación Ambiental para ingresar un proyecto a evaluación?',
      '¿Qué instruye la Superintendencia del Medio Ambiente sobre este reporte?',
      '¿Qué permiso sectorial pide este organismo y con qué requisitos?',
    ],
    // Sus organismos salen de lo publicado en producción (son decenas): no se listan a mano.
    supervisores: [],
  },
]

export const getArea = (slug: string) => AREAS.find((a) => a.slug === slug)
export const getSupervisor = (area: Area, slug: string) => area.supervisores.find((s) => s.slug === slug)

export const AVISO_LEGAL = 'Información normativa con su fuente; no constituye asesoría legal.'
