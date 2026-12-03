/**
 * Post-build: stamp a translated <head> into fr/ and es/ copies of index.html,
 * so crawlers and link previews (LinkedIn, Slack) see the right language
 * without running JS. Copy comes from translations.ts (Node strips its types).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { TRANSLATIONS } from '../src/app/core/i18n/translations.ts';
import { SITE_URL } from '../src/app/data/site.ts';

const LOCALES = { en: 'en_CA', fr: 'fr_CA', es: 'es_CO' };
const pagePath = (lang) => (lang === 'en' ? '/' : `/${lang}/`);
const escapeAttr = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/** Returns `html` with every language-dependent head tag set for `lang`. */
export function localizeHead(html, lang) {
  const t = TRANSLATIONS[lang];
  const url = `${SITE_URL}${pagePath(lang)}`;
  const title = escapeAttr(t['meta.title']);
  const desc = escapeAttr(t['meta.description']);
  const others = Object.values(LOCALES).filter((l) => l !== LOCALES[lang]);
  const replacements = [
    [/<html lang="[^"]*"/, `<html lang="${lang}"`],
    [/<title>[^<]*<\/title>/, `<title>${title}</title>`],
    [/(name="description" content=")[^"]*/, `$1${desc}`],
    [/(property="og:title" content=")[^"]*/, `$1${title}`],
    [/(property="og:description" content=")[^"]*/, `$1${desc}`],
    [/(property="og:url" content=")[^"]*/, `$1${url}`],
    [/(property="og:locale" content=")[^"]*/, `$1${LOCALES[lang]}`],
    [/(rel="canonical" href=")[^"]*/, `$1${url}`],
  ];
  let out = html;
  for (const [pattern, value] of replacements) {
    if (!pattern.test(out)) throw new Error(`postbuild: tag not found: ${pattern}`);
    out = out.replace(pattern, value);
  }
  let i = 0;
  return out.replace(/(property="og:locale:alternate" content=")[^"]*/g, (_, p) => p + others[i++]);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = new URL('../dist/portfolio/browser/', import.meta.url);
  const html = readFileSync(new URL('index.html', dir), 'utf8');
  for (const lang of ['fr', 'es']) {
    mkdirSync(new URL(`${lang}/`, dir), { recursive: true });
    writeFileSync(new URL(`${lang}/index.html`, dir), localizeHead(html, lang));
  }
  writeFileSync(new URL('404.html', dir), localizeHead(html, 'en'));
  console.log('postbuild: wrote fr/, es/ and 404.html');
}
