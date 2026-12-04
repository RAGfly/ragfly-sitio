// Cobertura consultable de REGfly por país: la fuente es el corpus publicado en PROD
// (GET /regu/cobertura-publica). Solo nombres, sin cantidades. La misma lista resume el
// correo de bienvenida, que enlaza a /<país>/cobertura#<slug> cuando un área trae muchas.

export type WorkspaceCobertura = {
  nombre: string
  slug: string
  areas: string[]
  tipos_documento: string[]
}

export async function cargarCobertura(pais: string): Promise<WorkspaceCobertura[] | null> {
  const base = process.env.RAGFLY_API_URL || 'https://api.ragfly.ai'
  try {
    const respuesta = await fetch(
      `${base}/regu/cobertura-publica?pais=${encodeURIComponent(pais)}`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(9000) },
    )
    if (!respuesta.ok) return null
    const datos = await respuesta.json() as { workspaces?: WorkspaceCobertura[] }
    const workspaces = (datos.workspaces ?? []).filter((w) => w?.nombre && w?.slug)
    return workspaces.length ? workspaces : null
  } catch {
    return null
  }
}
