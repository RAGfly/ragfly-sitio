import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const locales = ['en', 'pt', 'fr', 'de'];
const catalogos = Object.fromEntries(locales.map((locale) => [locale, JSON.parse(readFileSync(new URL(`../content/regfly-i18n/${locale}.json`, import.meta.url), 'utf8'))]));
// Cada idioma escribe los miles a su modo («2.000», «2,000», «2 000»): se comparan las cifras, no el separador.
const numeros = (s) => (s.match(/(?<!\w)\d+(?:[.,\u00a0\u202f ]\d{3}(?!\d))*(?:[.,]\d+)?(?!\w)/g) ?? [])
  .map((n) => n.replace(/[.,\u00a0\u202f ]/g, '')).sort();

test('los cuatro idiomas contienen las mismas traducciones y conservan los números legales', () => {
  const claves = Object.keys(catalogos.en).sort();
  assert.ok(claves.length > 100);
  for (const locale of locales) {
    assert.deepEqual(Object.keys(catalogos[locale]).sort(), claves, locale);
    for (const clave of claves) {
      assert.ok(catalogos[locale][clave].trim(), `${locale}: ${clave}`);
      assert.deepEqual(numeros(catalogos[locale][clave]), numeros(clave), `${locale}: ${clave}`);
    }
  }
});
