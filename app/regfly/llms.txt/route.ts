import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import { esHostRegfly, URL_REGFLY } from '../../../lib/host'

export async function GET() {
  if (!esHostRegfly((await headers()).get('host'))) notFound()
  const cuerpo = `# REGfly, by RAGfly

> Que tu IA responda con la normativa vigente. Normativa chilena con cita a la norma y al artículo. Simple, vigente y preciso.

REGfly es el módulo de regulación de RAGfly. Se consulta por chat, MCP, REST, SDK y CLI con la cuenta RAGfly.

- RAG Agéntico: REGfly redacta la respuesta con su cita, por chat, MCP (\`ask\`) o API (\`POST /v1/ask\`).
- Retrieve Básico: REGfly busca y entrega la normativa con su vigencia y tu agente redacta (MCP \`search_documents\`, API \`POST /v1/documents/search\`).
- Cada plan trae un cupo mensual para cada uno; Free: 4 preguntas de RAG Agéntico y 25 búsquedas de Retrieve Básico por persona.

- Cita primero la norma superior cuando hay conflicto entre normas.
- Cada documento guarda fuente oficial, fecha de vigencia y fecha de término; lo derogado se marca.
- Si la respuesta no está respaldada, o la pregunta queda fuera de cobertura, se abstiene.
- La cobertura se nombra por área y regulador, con estado: Disponible (hoy se puede consultar) o Próximamente. La lista vigente está en ${URL_REGFLY}/cl/cobertura.

Aviso: información normativa con su fuente; no constituye asesoría legal.

## Páginas
- ${URL_REGFLY}/cl
- ${URL_REGFLY}/sitemap.xml
`
  return new Response(cuerpo, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
