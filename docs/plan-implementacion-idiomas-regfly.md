# Plan de implementación de idiomas REGfly

Objetivo: aplicar al sitio REGfly la misma selección de idioma que RAGfly y traducir al español, inglés, portugués, francés y alemán las superficies solicitadas.

1. Adaptar la resolución de idioma del proxy para el host REGfly sin cambiar rutas, y usar el locale efectivo en el atributo `lang`, la metadata y el selector existente.
2. Extraer los textos de la portada, componentes de navegación y formulario, área y regulador a los mensajes de los cinco locales. Conservar slugs, nombres oficiales de organismos, referencias a normas y URLs. Localizar los datos de cobertura por identificador estable, sin alterar estado o afirmaciones.
3. Verificar paridad de claves y placeholders, lint y compilación; comprobar render, navegación, formulario, metadata y selector para cada locale en portada y páginas interiores; contrastar el host RAGfly para evitar regresiones.
4. Abrir un PR aislado y seguir el despliegue, comprobando ambos dominios. No afirmar cupos o planes de pago aún no operativos.
