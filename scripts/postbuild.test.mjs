import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TRANSLATIONS } from '../src/app/core/i18n/translations.ts';
import { SITE_URL } from '../src/app/data/site.ts';
import { localizeHead } from './postbuild.mjs';

const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');

test('French head is translated with its own canonical', () => {
  const out = localizeHead(html, 'fr');
  assert.match(out, /<html lang="fr">/);
  assert.ok(out.includes(`<title>${TRANSLATIONS.fr['meta.title']}</title>`));
  assert.ok(out.includes(`name="description" content="${TRANSLATIONS.fr['meta.description']}"`));
  assert.ok(out.includes('property="og:locale" content="fr_CA"'));
  assert.ok(out.includes(`rel="canonical" href="${SITE_URL}/fr/"`));
  assert.ok(out.includes(`property="og:url" content="${SITE_URL}/fr/"`));
});

test('English canonical is the site root', () => {
  assert.ok(localizeHead(html, 'en').includes(`rel="canonical" href="${SITE_URL}/"`));
});

test('every language lists all hreflang alternates and the OG image', () => {
  for (const lang of ['en', 'fr', 'es']) {
    const out = localizeHead(html, lang);
    assert.ok(out.includes(`hreflang="en" href="${SITE_URL}/"`), lang);
    assert.ok(out.includes(`hreflang="fr" href="${SITE_URL}/fr/"`), lang);
    assert.ok(out.includes(`hreflang="es" href="${SITE_URL}/es/"`), lang);
    assert.ok(out.includes(`hreflang="x-default" href="${SITE_URL}/"`), lang);
    assert.ok(out.includes(`property="og:image" content="${SITE_URL}/og.png"`), lang);
  }
});
