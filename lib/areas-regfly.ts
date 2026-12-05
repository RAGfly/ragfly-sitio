// Las áreas de REGfly tal como se muestran: texto escrito a mano + estado real de producción.
// Todas las páginas que nombran la cobertura leen de aquí, no de AREAS directamente.

import { AREAS, type Area } from '../content/regfly-areas'
import { combinarAreas } from './areas-regfly-combinar'
import { cargarCobertura } from './cobertura-regfly'

export async function areasVigentes(pais = 'CL'): Promise<Area[]> {
  return combinarAreas(AREAS, await cargarCobertura(pais)).areas
}
