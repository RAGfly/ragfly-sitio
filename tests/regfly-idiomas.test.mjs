import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const locales = ['en', 'pt', 'fr', 'de'];
const catalogos = Object.fromEntries(locales.map((locale) => [locale, JSON.parse(readFileSync(new URL(`../content/regfly-i18n/${locale}.json`, import.meta.url), 'utf8'))]));
const numeros = (s) => (s.match(/(?<!\w)\d+(?:[.,]\d+)*(?!\w)/g) ?? []).sort();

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
