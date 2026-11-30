# Traducción del sitio REGfly

Propuesta para completar la traducción a español, inglés, portugués, francés y alemán.

Regla única (usuario, 2026-11-30): REGfly se comporta en idiomas exactamente igual que RAGfly, en todos los países, sin lista de idiomas por país ni excepciones. Esta regla reemplaza la vigente hasta hoy («REGfly: sitio en español y solo Chile, sin selector de idioma», `proxy.ts`, y `lang="es-CL"` fijo en `app/layout.tsx`).

1. Mantener las rutas y nombres de marca de REGfly. Usar la preferencia de idioma del visitante, con el selector existente de RAGfly y el mismo orden de resolución de locale (idioma elegido, navegador, país del visitante, inglés). Lo único propio del host regfly.ai es técnico: hoy `proxyRegfly` sale del flujo antes de resolver el idioma y debe pasar por la misma resolución que ragfly.ai.
2. Extraer a mensajes traducibles todos los textos visibles de la portada, menú, formularios, cobertura, fichas de áreas y supervisores, ilustraciones, errores, metadatos y accesibilidad. Mantener en español el nombre oficial de una norma o institución cuando se use como título de fuente y conservar enlaces y códigos estables.
3. Conservar los datos comerciales en su origen autorizado: precios de REGfly por país y cupos Free personales. No reutilizar descripciones de RAGfly Privado ni presentar como operativos los cupos o planes no desplegados.
4. Verificar los cinco idiomas en `/cl` y en una página por área y supervisor, selector, formularios y títulos; comprobar paridad de claves, variables y enlaces, compilación y ausencia de texto español accidental en los otros cuatro idiomas. Verificar que ragfly.ai conserva sus rutas e idiomas.
5. Integrar a TEST y publicar solo tras validación, respetando las fuentes de copy y el alcance de cobertura acreditado.
