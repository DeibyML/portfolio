# Deiby Montoya — Portfolio

Personal portfolio built with **Angular 21** (standalone components, signals, zoneless change detection). Dark editorial design: Fraunces + Archivo + JetBrains Mono, warm ink palette with copper accents.

## Stack & decisions

- **Angular 21, one runtime dependency: `three`.** It renders the hero's wireframe piece and is dynamically imported only on WebGL-capable devices, so it ships as a lazy chunk and never weighs on the initial bundle. Everything else — i18n, scroll reveals, particles, the skills constellation, custom cursor, magnetism, tilt — is hand-rolled with signals, canvas 2D, `IntersectionObserver` and CSS.
- **One shared rAF loop** (`MotionService`) drives every animated piece outside Angular change detection; each canvas pauses when off screen, and the whole motion layer degrades cleanly on mobile, coarse pointers and `prefers-reduced-motion`.
- **Runtime i18n (EN / FR / ES).** English keys define the `TranslationKey` type, so a missing translation in any language is a compile error. The language preference persists in `localStorage`.
- **No router.** Single page, in-page anchors; the initial bundle stays around 66 kB transferred. The chat panel and command palette are `@defer` chunks (~3 kB each) that load on first use.
- **Self-hosted fonts** (`public/fonts`, latin + latin-ext): no third-party requests on load.

## Getting started

```bash
npm install
npm start          # Angular dev server on http://localhost:4200 (no /api/chat)
npm test           # vitest unit tests + node --test for the build scripts
npm run build      # production build into dist/portfolio/browser (+ fr/, es/ heads)
npm run dev:worker # after a build: the real Worker on http://localhost:8787, chat included
```

`npm run dev:worker` serves the last build and calls Workers AI for real (it uses the account's quota and needs `npx wrangler login` once).

## Project structure

```
src/app/
├── core/              # i18n (translations.ts + I18nService), theme, UiState (chat/palette open state)
├── data/profile.ts    # ALL content: experience, projects, skills, education, languages
├── data/site.ts       # SITE_URL (import-free so build scripts can read it)
├── features/          # chat (panel, launcher, shared protocol), palette (⌘K), cv (print-only résumé)
├── layout/            # header (nav, ⌘K chip, language switcher), footer
├── sections/          # hero, about, experience, projects, skills, contact
└── shared/            # reveal, magnetic, tilt, scroll/print helpers
worker/index.ts        # Cloudflare Worker: POST /api/chat, everything else → static assets
scripts/               # postbuild.mjs (per-language heads), og-template.html (social image source)
```

## Theming

The whole palette derives from three RGB triplets at the top of `src/styles.scss`:

```scss
--ink-rgb: 14, 12, 9; /* page background */
--cream-rgb: 237, 230, 218; /* text */
--copper-rgb: 217, 138, 87; /* accent */
```

Every background, border, glow and hover state is computed from these via `rgb()` / `rgba()` / `color-mix()`, so changing the three triplets re-themes the entire site. Flag-chip colors live next to them as `--flag-*` tokens.

## Editing content

- **Facts** (companies, dates, links, tech tags): edit `src/app/data/profile.ts`.
- **Copy** (any visible sentence): edit `src/app/core/i18n/translations.ts` in all three languages — the compiler flags anything you miss.
- **Adding a language:** add its code to `LANGS`, provide a dictionary typed `Record<TranslationKey, string>`, done.

## Deploy (Cloudflare Workers)

Live at **https://portfolio.deiby-sk.workers.dev**. The repo is connected to the Cloudflare Worker `portfolio` (Workers Builds): every push to `main` runs `npm run build` and `npx wrangler deploy`. `wrangler.toml` holds everything else:

- `[assets]` serves `dist/portfolio/browser`, with a single-page-app fallback so `/fr` and `/es` load directly.
- `worker/index.ts` only handles `/api/*` (`run_worker_first`): `POST /api/chat` streams a Workers AI answer grounded in `profile.ts` + `translations.ts` (same files the site renders, so the chat never drifts from the page).
- `[ai] binding = "AI"`: no API key; the free Workers AI quota is the only limit. When it runs out, the chat shows an "email me" fallback.

`SITE_URL` in `src/app/data/site.ts` feeds canonical, hreflang, Open Graph and the CV. Change it when a custom domain is attached.

### Custom domain

Buy a domain (Cloudflare Registrar sells at cost), then Worker → Settings → Domains & Routes → Add custom domain. Update `SITE_URL` and the URLs in `src/index.html`, and regenerate `public/og.png` from `scripts/og-template.html` if the footer URL should change.

## Recruiter features

- **Printable CV:** "Download CV" (or ⌘P) prints `<app-cv>`, a résumé built from the same data in the current language. Save as PDF from the print dialog.
- **Ask my AI:** floating chat, loaded on first open (`@defer`).
- **Command palette:** ⌘K / Ctrl+K.
- **Per-language head:** `scripts/postbuild.mjs` writes `fr/index.html` and `es/index.html` with translated title, description, Open Graph, canonical and hreflang, so link previews are right in every language.
