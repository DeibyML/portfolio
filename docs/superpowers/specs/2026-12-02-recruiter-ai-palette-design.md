# Portfolio: recruiter-ready, AI chat, ⌘K, Cloudflare Pages

Date: 2026-12-02 · Status: draft, awaiting Deiby's approval

## Intent

The site says "Open to new opportunities". Its job is to turn a recruiter's or
hiring manager's visit into a conversation. Today it looks good, but it leaks
at the moments that matter: the shared link has no preview image, there is no
CV, and nothing backs up the "practical AI" claim in the hero. This round fixes
those leaks, adds one memorable feature that proves the AI angle, and moves
hosting to Cloudflare Pages so the site can have a backend.

## Goals

- **A · Recruiter-ready:** rich link previews (LinkedIn, Slack, email), a CV that
  is always in sync with the site in EN/FR/ES, correct SEO signals per language,
  faster first paint.
- **C · "Ask my AI":** a chat where a visitor asks about Deiby's experience and
  gets grounded answers in their own language.
- **D · Developer touches:** ⌘K / Ctrl+K command palette, a console easter egg,
  a short "Now" note.
- **Hosting:** Cloudflare Pages at `*.pages.dev`, auto-deploying on every push.

## Non-goals

- Case studies / impact metrics (option B) and contact form + analytics (option E).
- A custom domain (later; Pages makes it a dashboard click).
- Angular SSR / router.

## Anti-goals (failure even if it "works")

- The chat invents facts (jobs, dates, skills, salary) not in `profile.ts` /
  `translations.ts`.
- The chat or palette weighs on the initial bundle or breaks the current
  Lighthouse/motion behaviour on mobile and `prefers-reduced-motion`.
- A second copy of the content to keep in sync (CV, chat context or meta tags
  drifting from `profile.ts` + `translations.ts`).
- Any copy that misses FR/ES (the `TranslationKey` type must keep enforcing it).

## Constraints

- Angular 21, zoneless, no router, `three` is the only runtime dependency. Keep it that way.
- Content lives in `src/app/data/profile.ts` and `src/app/core/i18n/translations.ts` only.
- Copy rules from `translations.ts`: no em dashes; French narrow no-break space before `:`.
- Deploy: Deiby connects the GitHub repo in the Cloudflare dashboard (Git
  integration). Cloudflare runs the build; CI tests no longer gate deploys.
- Workers AI free tier (~10k neurons/day). No paid services.
- Calendly link `calendly.com/deiby` is real; keep it.

## Approaches considered

| Piece | Options | Picked | Why |
|---|---|---|---|
| Hosting | Cloudflare Pages · stay on GitHub Pages · both | **Cloudflare Pages** (Deiby) | Only option with Functions for the chat. |
| Deploy | Actions + API token · dashboard Git integration · manual wrangler | **Dashboard Git integration** (Deiby) | Fewest secrets; Cloudflare builds on push. |
| CV | Deiby's PDFs · generated from site data · skip | **Generated from site data** (Deiby) | Never drifts from the site. |
| CV mechanism | separate build-generated `/cv` pages · in-app print view | **In-app print view** (my call) | A hidden `<app-cv>` shown only under `@media print`; "Download CV" calls `window.print()`. Zero build scripts, current language for free, uses the same `i18n.t()`. |
| "Prerender" | Angular SSG via `@angular/ssr` · per-language static `<head>` | **Per-language static head** (my call) | Crawlers for LinkedIn/Slack previews only read `<head>`; Google renders JS. SSG would need a router and SSR-safe code across every canvas/`document` use, for little extra gain. |
| Chat model | Workers AI · external API (Claude/OpenAI) | **Workers AI** (Deiby, via option C) | Free tier, same platform, no key to manage. |

## Design

### Hosting & build

- Base href becomes `/`. Language URLs stay `/`, `/fr`, `/es` (no change in `I18nService`).
- `npm run build` = `ng build && node scripts/postbuild.mjs`. The post-build
  script writes `fr/index.html` and `es/index.html` (and keeps `404.html`) with
  a translated `<head>`: `<html lang>`, `<title>`, `description`, `og:*`,
  `og:locale`, `canonical`, and `hreflang` alternates (`en`, `fr`, `es`,
  `x-default`). The text comes from new `meta.title` / `meta.description` keys
  in `translations.ts`, which the script imports directly (Node 24 strips the
  TS types natively; `.node-version` pins 24 for Cloudflare's build image).
- `wrangler.toml` (Pages flavour) holds `pages_build_output_dir =
  "dist/portfolio/browser"` and the `[ai] binding = "AI"`, so config is in the repo.
- Site origin (`https://<project>.pages.dev`) lives in one constant `SITE_URL`
  in `profile.ts`, used by the post-build script for absolute URLs.
- The GitHub Pages workflow is deleted once the `pages.dev` site is confirmed
  live. The README "Deploy" section is rewritten for Cloudflare.
- At runtime, the existing i18n `effect` also updates `document.title` and the
  description meta when the language changes.

### A · Recruiter-ready

- **OG image:** one 1200×630 PNG (`public/og.png`), language-neutral (DM mark,
  name, role, the copper/ink palette). Rendered once from an HTML template with
  a headless browser and committed. `twitter:card` becomes `summary_large_image`.
- **CV:** `<app-cv>` component, `display: none` on screen, the only visible
  thing under `@media print` (everything else hidden). A4/Letter-friendly, one
  to two pages, black on white, Archivo + Fraunces: name, role, contact line
  (email, LinkedIn, GitHub, site URL), summary (`about.p1`), experience,
  selected projects (featured + GitHub ones), skills by group, education,
  languages. "Download CV" buttons go in the hero CTAs and the contact section;
  they call `window.print()`. New keys like `cv.download`, `cv.summary` in all
  three languages.
- **Fonts:** self-host the three families as variable woff2 (latin + latin-ext
  for FR/ES accents) under `public/fonts`, with `@font-face` in `styles.scss`
  and a `preload` for Fraunces; remove the Google Fonts links.

### C · "Ask my AI"

- **UI:** a floating button (bottom-right, "Ask my AI ✦") opens a panel.
  The panel component is loaded with `@defer (on interaction)` so it costs
  nothing until clicked. It contains: a short intro line, three translated
  starter questions as chips, the message list, an input (max 500 chars), and a
  footer line saying answers are AI-generated with a "prefer email?" link.
  Streams tokens as they arrive. Respects reduced motion. Keyboard: Esc closes,
  focus is trapped while open. Hidden in print.
- **API:** `functions/api/chat.ts`, `POST /api/chat` with
  `{ lang, messages: [{role, content}] }`. Validates the shape, keeps the last
  6 messages, truncates each to 500 chars, rejects anything else with 400.
  Calls `env.AI.run(model, { messages, stream: true, max_tokens: 400 })` and
  pipes the SSE stream back.
- **Grounding:** the system prompt is built at bundle time from `PROFILE`,
  `EXPERIENCE`, `PROJECTS`, `SKILL_GROUPS`, `EDUCATION` and the English
  translations (wrangler bundles the imports from `src/`, so there is one
  source of truth). Rules: speak about Deiby in the third person; answer
  only from the provided facts; if it is not there, say so and point to email;
  reply in the visitor's language (`lang` as default); stay on his professional
  profile and politely decline anything else; no salary or personal details
  beyond what is on the site.
- **Model:** a current Workers AI instruct model that handles EN/FR/ES well
  (Llama 3.3 70B fast or newer; confirmed against the live model catalog at
  build time).
- **Failure:** if the function errors or the daily quota is used up, the panel
  shows a translated "I'm offline right now, email Deiby" message with the
  mailto link. `ponytail:` no per-IP rate limit; the free-tier quota is the
  ceiling. Add Turnstile or a rate-limit binding if abuse shows up.
- **Local dev:** `npx wrangler pages dev` proxying `ng serve` on 4300 (the AI
  binding runs remotely and uses the same quota).

### D · Developer touches

- **Command palette:** native `<dialog>` opened by ⌘K / Ctrl+K and by a small
  "⌘K" chip in the desktop header. Type to filter, ↑/↓, Enter, Esc. Actions:
  go to each section, switch EN/FR/ES, toggle theme, copy email (with a
  "copied" confirmation), download CV, ask my AI, open GitHub / LinkedIn /
  LangGrade / Calendly. All labels translated. Deferred-loaded too.
- **Console easter egg:** on boot, one styled `console.log` with the DM mark in
  ASCII, a line inviting developers to say hi, the email, and "Press ⌘K".
- **"Now":** a fourth block in the About facts column: two or three short lines
  (draft: building LangGrade; applying AI to real workflows; sharpening French
  toward C1). Deiby confirms or edits the wording.

## Left to the builder

- Exact visual styling of the chat panel, palette and CV page within the
  existing tokens and type scale.
- Starter question wording, palette ordering, translated copy (following the
  copy rules).
- Tests: i18n completeness already covered by the type; add one small spec for
  the chat request validation and one for the palette filter.

## Deiby's steps

1. In Cloudflare: Workers & Pages → Create → Pages → Connect to Git → this repo.
   Build command `npm run build`, output `dist/portfolio/browser`. Pick the
   project name (it becomes `<name>.pages.dev`) and tell Claude.
2. Confirm or edit the "Now" lines.
