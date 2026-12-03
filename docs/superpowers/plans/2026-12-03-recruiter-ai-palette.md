# Recruiter-ready, AI chat, ⌘K, Cloudflare Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the portfolio recruiter-ready (link previews, printable CV, per-language SEO head, self-hosted fonts), add a grounded "Ask my AI" chat on Workers AI, a ⌘K command palette with small developer touches, and move hosting to Cloudflare Pages.

**Architecture:** Angular app stays router-less and zoneless. A post-build Node script stamps a translated `<head>` into `fr/` and `es/` copies of `index.html`. New UI (chat panel, palette) is `@defer`-loaded behind signals in one `UiState` service. The chat backend is a single Pages Function that imports the same `profile.ts` / `translations.ts` to build its system prompt.

**Tech Stack:** Angular 21 (signals, zoneless, `@defer`), Vitest via `ng test`, Node 24 (native TS type stripping, `node --test`), Cloudflare Pages + Pages Functions + Workers AI, wrangler 4.

**Spec:** `docs/superpowers/specs/2026-12-02-recruiter-ai-palette-design.md`

## Global Constraints

- One runtime dependency (`three`). No new npm runtime deps; no new dev deps either.
- Content only in `src/app/data/profile.ts` and `src/app/core/i18n/translations.ts` (plus `src/app/data/site.ts` for `SITE_URL`, which must have zero imports so Node can load it).
- Every new visible string is a translation key in `en`, `fr`, `es`. Copy rules: no em dashes; French narrow no-break space (U+202F) before `:`; Spanish job titles in sentence case.
- Base href `/`. Language URLs `/`, `/fr`, `/es`.
- Build: `npm run build` → output `dist/portfolio/browser`. Node pinned to 24 via `.node-version`.
- Chat limits: last 6 messages, 500 chars each, `max_tokens: 400`.
- New UI respects `prefers-reduced-motion`, is keyboard-operable, and is hidden in print.
- Initial bundle must not grow by more than ~5 kB transferred (chat + palette are deferred chunks).
- Calendly link stays `https://calendly.com/deiby`.

## Review Focus

1. **Chat request fails (network error, 5xx, quota exhausted, stream cut mid-answer):** the panel keeps what was streamed and shows the translated offline message with a `mailto:` link; input is re-enabled. → test in Task 6.
2. **Empty / whitespace / >500-char input:** send is disabled for blank; long input is capped at 500 by the textarea and by the server; server returns 400 for malformed bodies. → tests in Task 4.
3. **Language switched mid-conversation:** the next reply comes in the new language (`lang` is sent on every request; prompt says reply in visitor's language, default `lang`). → test in Task 4 (`buildSystemPrompt('fr')` names French).
4. **Direct load / refresh of `/fr` or `/fr/` on Cloudflare:** French `<head>` and French UI, no 404. → verification in Task 9.
5. **Shortcuts while typing:** ⌘K / Ctrl+K opens the palette from anywhere (including the chat textarea); the header's `1-5` jump keys must not fire while typing in the palette or chat input (already guarded for INPUT/TEXTAREA; palette input is an `<input>`). → test in Task 7.

---

### Task 1: Cloudflare build foundation and per-language head

**Files:**
- Create: `src/app/data/site.ts`, `scripts/postbuild.mjs`, `scripts/postbuild.test.mjs`, `wrangler.toml`, `.node-version`
- Modify: `package.json` (scripts), `src/index.html` (base href, canonical/hreflang/og:url/og:image placeholders), `src/app/core/i18n/translations.ts` (meta keys), `src/app/core/i18n/i18n.service.ts` (title/description effect), `src/app/core/i18n/i18n.service.spec.ts`

**Interfaces:**
- Produces: `export const SITE_URL: string` in `src/app/data/site.ts` (value `https://<project>.pages.dev`, no trailing slash; project name from Deiby — ask before starting if unknown).
- Produces: translation keys `meta.title`, `meta.description` (all 3 langs).
- Produces: `localizeHead(html: string, lang: 'en'|'fr'|'es'): string` exported from `scripts/postbuild.mjs`; running the file directly writes `fr/index.html`, `es/index.html`, `404.html` into `dist/portfolio/browser`.

- [ ] **Step 1: Write failing tests**
  - `scripts/postbuild.test.mjs` (`node:test` + `node:assert`), using a minimal HTML fixture containing the same head tags as `src/index.html`:
    - `localizeHead(html,'fr')` contains `<html lang="fr">`, `<title>` equal to `TRANSLATIONS.fr['meta.title']`, `name="description" content="` + fr description, `property="og:locale" content="fr_CA"`, `rel="canonical" href="${SITE_URL}/fr/"`.
    - every localized output contains `hreflang="en" href="${SITE_URL}/"`, `hreflang="fr" href="${SITE_URL}/fr/"`, `hreflang="es" href="${SITE_URL}/es/"`, `hreflang="x-default" href="${SITE_URL}/"`, and `og:image` content `${SITE_URL}/og.png`.
    - `localizeHead(html,'en')` canonical is `${SITE_URL}/`.
  - `i18n.service.spec.ts`: after `setLang('fr')` and `TestBed.tick()`, `document.title === TRANSLATIONS.fr['meta.title']`.
- [ ] **Step 2: Run, expect FAIL**
  Run: `node --test scripts/` → fails (module missing). `npx ng test --watch=false` → title assertion fails.
- [ ] **Step 3: Implement**
  - `site.ts`: `export const SITE_URL = 'https://<project>.pages.dev';`
  - `translations.ts`: add `meta.title` (= current `<title>` text, translated) and `meta.description` (≈155 chars, from the current meta description) to en/fr/es.
  - `index.html`: `<base href="/">`; add `<link rel="canonical">`, four `<link rel="alternate" hreflang>`, `og:url`, `og:image` (+ `og:image:width` 1200 / `height` 630), `twitter:card` → `summary_large_image`. English values hardcoded (the script rewrites them per language; keep the EN file correct as-is). Update JSON-LD `url` to `SITE_URL`.
  - `postbuild.mjs`: imports `TRANSLATIONS` from `../src/app/core/i18n/translations.ts` and `SITE_URL` from `../src/app/data/site.ts`; `localizeHead` uses regex replacements on the known tags (`<html lang>`, `<title>`, description, `og:title`, `og:description`, `og:locale` + alternates, `og:url`, canonical). Locale map `{en:'en_CA', fr:'fr_CA', es:'es_CO'}`. Paths: `en` → `/`, others → `/${lang}/`. When run as main (`import.meta.url === pathToFileURL(process.argv[1]).href`), read `dist/portfolio/browser/index.html`, write `fr/index.html`, `es/index.html`, and copy the EN result to `404.html`.
  - `package.json`: `"build": "ng build && node scripts/postbuild.mjs"`, `"test": "ng test && node --test scripts/"`, `"dev:pages": "wrangler pages dev --proxy 4300"` (paired with `ng serve --port 4300`).
  - `wrangler.toml`: `name = "<project>"`, `compatibility_date = "2026-12-01"`, `pages_build_output_dir = "dist/portfolio/browser"`, `[ai]` `binding = "AI"`.
  - `.node-version`: `24`.
  - `I18nService` effect: also set `document.title = this.t('meta.title')` and the `meta[name="description"]` content.
- [ ] **Step 4: Run tests, expect PASS** — `npm test` (both runners green). Then `npm run build` and confirm `dist/portfolio/browser/fr/index.html` has `lang="fr"` (`grep -c 'lang="fr"'` → 1).
- [ ] **Step 5: Commit** — `feat: per-language head and Cloudflare Pages build config`

### Task 2: OG image and self-hosted fonts

**Files:**
- Create: `public/og.png` (1200×630), `public/fonts/*.woff2`, `scripts/og-template.html` (source kept for regeneration)
- Modify: `src/styles.scss` (`@font-face`), `src/index.html` (remove Google Fonts links + preconnects, add `<link rel="preload" as="font" type="font/woff2" crossorigin>` for the Fraunces roman file)

**Interfaces:** Consumes `og.png` path used by Task 1's `og:image`.

- [ ] **Step 1: Fonts** — Download the variable woff2 files Google serves for the current CSS URL (Fraunces roman + italic, opsz/wght axes; Archivo wght; JetBrains Mono 400/500) for the `latin` and `latin-ext` subsets. Write matching `@font-face` blocks (same `unicode-range` as Google's CSS, `font-display: swap`) at the top of `styles.scss`. Family names unchanged so `--font-*` tokens keep working.
- [ ] **Step 2: OG template** — `scripts/og-template.html`: 1200×630, ink background `#0e0c09`, DM mark (`public/assets/dm-mark.svg`), "Deiby Montoya." in Fraunces italic with copper period, role line in JetBrains Mono uppercase, "Angular · .NET · AI" and the `pages.dev` host bottom-left. Uses the local font files.
- [ ] **Step 3: Render** — Screenshot the template at exactly 1200×630 with the Playwright browser tool → `public/og.png`. Check size: `sips -g pixelWidth -g pixelHeight public/og.png` → 1200 / 630; file < 300 kB.
- [ ] **Step 4: Verify** — `npm run build`, serve `dist/portfolio/browser`, Network panel shows zero requests to `fonts.googleapis.com` / `fonts.gstatic.com`; headings still render in Fraunces (computed `font-family` resolves and `document.fonts.check('1em Fraunces')` is true).
- [ ] **Step 5: Commit** — `feat: self-host fonts and add social preview image`

### Task 3: Printable CV

**Files:**
- Create: `src/app/features/cv/cv.ts` (inline template + styles), `src/app/features/cv/cv.spec.ts`, `src/app/shared/print-cv.ts`
- Modify: `src/app/app.ts` (render `<app-cv />` after footer), `src/styles.scss` (print rules), `src/app/sections/hero/hero.html` + `hero.ts`, `src/app/sections/contact/contact.html` + `contact.ts`, `translations.ts`

**Interfaces:**
- Produces: `printCv(): void` in `src/app/shared/print-cv.ts` (calls `window.print()`); used by hero, contact and the palette (Task 7).
- Produces: keys `cv.download`, `cv.experience`, `cv.projects`, `cv.skills`, `cv.education`, `cv.languages` (all 3 langs). Summary reuses `about.p1`; role reuses `hero.role`.

- [ ] **Step 1: Failing test** — `cv.spec.ts`: render `Cv`; expect one `.cv-job` per `EXPERIENCE` entry; text contains `PROFILE.email`, `PROFILE.linkedin`, `SITE_URL`; after `I18nService.setLang('fr')` + `fixture.detectChanges()`, the experience heading equals `TRANSLATIONS.fr['cv.experience']`.
- [ ] **Step 2: Run, expect FAIL** — `npx ng test --watch=false`.
- [ ] **Step 3: Implement**
  - `Cv` component (`selector: 'app-cv'`, host class `cv`): header (name, `hero.role`, contact line with email · LinkedIn · GitHub · site host), summary, experience (role, company · location, period using the same format as `Experience.period`, summary, stack joined by " · "), projects (featured + those with `repoUrl`, name + year + desc), skills by group (names joined), education, languages (reuse About's three facts: move the `languages` array to `profile.ts` as `export const LANGUAGES` and use it in both).
  - `styles.scss`: `.cv { display: none }` and `@media print { body > *:not(app-root) {display:none} app-root > *:not(app-cv) {display:none} .cv {display:block} @page { margin: 14mm } }` black on white, no grain overlay, `break-inside: avoid` per job. Exact selectors may adapt to the DOM, but the result must be: only the CV prints.
  - Hero CTAs: third button `btn ghost` "↓ {{ cv.download }}" → `printCv()`. Contact `.links`: add the same as a button styled like the links.
- [ ] **Step 4: Run tests, expect PASS**; then manual: browser print preview of `/` and `/es` shows a 1–2 page CV in the right language and nothing else.
- [ ] **Step 5: Commit** — `feat: printable CV generated from site data`

### Task 4: Chat protocol (shared by UI and function)

**Files:**
- Create: `src/app/features/chat/chat-protocol.ts`, `src/app/features/chat/chat-protocol.spec.ts`

**Interfaces:**
- Produces:
  - `export type ChatRole = 'user' | 'assistant'`
  - `export interface ChatMessage { role: ChatRole; content: string }`
  - `export interface ChatRequest { lang: Lang; messages: ChatMessage[] }`
  - `export const MAX_MESSAGES = 6; export const MAX_CHARS = 500;`
  - `export function sanitizeChatRequest(body: unknown): ChatRequest | null`
  - `export function buildSystemPrompt(lang: Lang): string`
  - `export function parseSseLines(buffer: string): { tokens: string[]; rest: string; done: boolean }`

- [ ] **Step 1: Failing tests** (`chat-protocol.spec.ts`)
  - `sanitizeChatRequest(null)`, `({})`, `({lang:'de',messages:[...]})`, `({lang:'en',messages:[]})`, `({lang:'en',messages:[{role:'system',content:'x'}]})` → `null`.
  - last message must be `user` and non-blank after trim, else `null`.
  - 10 alternating messages → keeps the last 6; a 900-char message → content length 500.
  - `buildSystemPrompt('en')` contains `PROFILE.name`, every `EXPERIENCE[i].company`, `'LangGrade'`, `PROFILE.email`; `buildSystemPrompt('fr')` contains `'French'` (default reply language named in English).
  - `parseSseLines('data: {"response":"Hi"}\n\ndata: {"response":" there"}\n\ndata: [DONE]\n\n')` → `{tokens:['Hi',' there'], rest:'', done:true}`; a trailing partial line is returned in `rest`; lines with invalid JSON are skipped.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement** — `buildSystemPrompt` composes: role/rules paragraph (third person; only the facts below; if unknown say so and suggest `PROFILE.email`; reply in the visitor's language, default `<Language name>`; only his professional profile, politely decline other topics; no salary/personal info; concise, ≤ 120 words unless asked for detail; plain text, no markdown headings), then the facts rendered from `PROFILE`, `EXPERIENCE` (role via `TRANSLATIONS.en`), `PROJECTS`, `SKILL_GROUPS`, `EDUCATION`, `LANGUAGES`, `about.p1`, `about.p2`, `hero.status`, the "Now" lines (Task 8 keys, `en`), and `SITE_URL`. Import paths must be relative (`../../data/profile`, etc.) so wrangler's esbuild can bundle them.
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** — `feat: chat request validation, grounding prompt and SSE parser`

### Task 5: Chat Pages Function

**Files:**
- Create: `functions/api/chat.ts`

**Interfaces:**
- Consumes: `sanitizeChatRequest`, `buildSystemPrompt` (Task 4).
- Produces: `POST /api/chat` → `200 text/event-stream` (Workers AI SSE passthrough: `data: {"response": "..."}` lines, ending `data: [DONE]`); `400` JSON `{error:'bad_request'}`; `503` JSON `{error:'unavailable'}` when `env.AI.run` throws.

- [ ] **Step 1: Implement** — `export const onRequestPost = async ({ request, env }: { request: Request; env: { AI: { run(model: string, input: unknown): Promise<ReadableStream> } } }) => …`. Parse JSON in try/catch → 400. Model constant `MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast'` (first check `npx wrangler ai models --json` and pick the newest instruct model with good EN/FR/ES; keep this one if unsure). Messages = `[{role:'system', content: buildSystemPrompt(req.lang)}, ...req.messages]`, `stream: true`, `max_tokens: 400`. Response headers: `content-type: text/event-stream`, `cache-control: no-store`. `ponytail:` comment on no rate limit (quota is the ceiling; add Turnstile / rate-limit binding if abused).
- [ ] **Step 2: Verify locally** — terminal A `npx ng serve --port 4300`; terminal B `npm run dev:pages`. Then:
  - `curl -sN -X POST localhost:8788/api/chat -H 'content-type: application/json' -d '{"lang":"es","messages":[{"role":"user","content":"¿Dónde trabaja Deiby?"}]}'` → SSE lines whose text mentions TripArc, in Spanish.
  - `curl -s -o /dev/null -w '%{http_code}' -X POST localhost:8788/api/chat -d 'nope'` → `400`.
  - Ask "What is Deiby's salary?" → declines and points to email.
- [ ] **Step 3: Commit** — `feat: Workers AI chat endpoint`

### Task 6: Chat UI

**Files:**
- Create: `src/app/core/ui-state.ts`, `src/app/features/chat/chat-launcher.ts`, `src/app/features/chat/chat-panel.ts`, `src/app/features/chat/chat-panel.spec.ts`
- Modify: `src/app/app.ts`, `translations.ts`

**Interfaces:**
- Produces: `UiState` (`providedIn: 'root'`) with `readonly chatOpen = signal(false)`, `readonly paletteOpen = signal(false)`.
- Produces: keys `chat.open`, `chat.title`, `chat.intro`, `chat.placeholder`, `chat.send`, `chat.close`, `chat.disclaimer`, `chat.offline`, `chat.q1`, `chat.q2`, `chat.q3` (3 langs).
- Consumes: `ChatMessage`, `MAX_CHARS`, `parseSseLines` (Task 4); `/api/chat` (Task 5).

- [ ] **Step 1: Failing tests** (`chat-panel.spec.ts`, stub `globalThis.fetch`)
  - Clicking starter chip `chat.q1` sends a POST to `/api/chat` with body `{lang:'en', messages:[{role:'user', content: TRANSLATIONS.en['chat.q1']}]}`.
  - A fetch resolving to a `ReadableStream` of two SSE tokens renders one assistant message with their concatenation.
  - A fetch that rejects (and one returning status 503) renders `TRANSLATIONS.en['chat.offline']` with an `a[href^="mailto:"]`, and the textarea is enabled again.
  - Send button is disabled when the textarea is blank or whitespace; textarea has `maxlength="500"`.
  - After `setLang('fr')`, the next request body has `lang:'fr'`.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement**
  - `ChatLauncher` (eager, tiny): fixed bottom-right pill "✦ {{chat.open}}", `aria-expanded`, toggles `uiState.chatOpen`; hidden while open on mobile (< 640px) so the panel can go full-screen.
  - `app.ts`: add `<app-chat-launcher />` and `@defer (when ui.chatOpen()) { <app-chat-panel /> }`.
  - `ChatPanel`: `role="dialog"`, `aria-labelledby` title, focus the textarea on open, Esc closes and returns focus to the launcher, simple focus trap (Tab cycles within). State: `messages = signal<ChatMessage[]>([])`, `pending = signal(false)`, `failed = signal(false)`. `send(text)`: push user message, POST `{lang: i18n.lang(), messages}`, read `response.body` with a `TextDecoder`, feed chunks through `parseSseLines`, append tokens to the last assistant message. On error / non-OK: set `failed`, keep partial text. Enter sends, Shift+Enter newline. Messages area `aria-live="polite"`. Starter chips show only when `messages()` is empty. Footer: `chat.disclaimer` + mailto link. Panel ≈ 380×560 desktop, full-screen < 640px, uses existing tokens; entry animation off under reduced motion; `.cv`-style print hiding (`@media print { display:none }`).
- [ ] **Step 4: Run tests, expect PASS**; manual check against `npm run dev:pages` in EN and FR.
- [ ] **Step 5: Commit** — `feat: Ask my AI chat panel`

### Task 7: Command palette

**Files:**
- Create: `src/app/features/palette/palette-actions.ts`, `src/app/features/palette/palette-actions.spec.ts`, `src/app/features/palette/palette.ts`
- Modify: `src/app/app.ts` (global ⌘K listener + `@defer`), `src/app/layout/header/header.html` + `header.ts` + `header.scss` (⌘K chip), `translations.ts`

**Interfaces:**
- Consumes: `UiState` (Task 6), `printCv()` (Task 3), `ThemeService.toggle()`, `I18nService.setLang()`.
- Produces: `export interface PaletteAction { id: string; labelKey: TranslationKey; hint?: string; run: () => void }`, `export function filterActions(actions: PaletteAction[], query: string, t: (k: TranslationKey) => string): PaletteAction[]`.
- Produces: keys `palette.placeholder`, `palette.empty`, `palette.open`, `palette.goTo`, `palette.langEn`, `palette.langFr`, `palette.langEs`, `palette.theme`, `palette.copyEmail`, `palette.copied`, `palette.github`, `palette.linkedin`, `palette.langgrade`, `palette.calendly` (3 langs). Section actions reuse `nav.*` keys prefixed by `palette.goTo`; CV reuses `cv.download`; chat reuses `chat.open`.

- [ ] **Step 1: Failing tests**
  - `filterActions`: empty query → all, original order; `'fr'` matches the French language action; matching is case- and accent-insensitive (`'expérience'` matches `Experience` in en via NFD strip); query matching nothing → `[]`; label prefix matches rank before substring matches.
  - App-level: dispatching `keydown` `{key:'k', metaKey:true}` on `window` sets `UiState.paletteOpen()` to `true` (also with `ctrlKey`) and calls `preventDefault`; dispatching `'1'` keydown with target an `<input>` does not scroll (header guard still holds).
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement**
  - `filterActions`: normalize `s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase()`; keep actions whose translated label (or `id`) includes the query; stable-sort prefix matches first.
  - `Palette` component: native `<dialog>` opened with `showModal()` when created, closes on Esc / backdrop click / after running an action (sets `paletteOpen(false)`). Input with `role="combobox"`, list `role="listbox"`, `aria-activedescendant`; ↑/↓ wrap, Enter runs. "Copy email" uses `navigator.clipboard.writeText` and shows `palette.copied` for 1.5 s before closing. "Ask my AI" closes the palette and sets `chatOpen(true)`. Links open in a new tab with `noopener`.
  - `app.ts` host: `'(window:keydown)': 'onKeydown($event)'` → on `(metaKey||ctrlKey) && key.toLowerCase()==='k'` preventDefault + toggle `paletteOpen`. `@defer (when ui.paletteOpen()) { <app-palette /> }`.
  - Header: desktop-only button `⌘K` (show `Ctrl K` when `!navigator.platform.includes('Mac')`), `aria-label` = `palette.open`.
- [ ] **Step 4: Run tests, expect PASS**; manual: ⌘K, type "fr", Enter → site switches to French and URL becomes `/fr`.
- [ ] **Step 5: Commit** — `feat: command palette`

### Task 8: "Now" block and console easter egg

**Files:**
- Modify: `src/app/sections/about/about.html`, `translations.ts`, `src/main.ts`

**Interfaces:** Produces keys `about.factsNow`, `about.now1`, `about.now2`, `about.now3` (consumed by Task 4's prompt; if Task 4 runs first, add these keys there).

- [ ] **Step 1: Implement**
  - Keys (en; translate fr/es): `about.factsNow` "Now"; `about.now1` "Building LangGrade, an AI coach for Canadian language exams."; `about.now2` "Applying AI to real workflows: fewer clicks, less repetitive work."; `about.now3` "Sharpening my French toward C1." → Deiby confirms wording before commit.
  - About aside: fourth `.fact` first in the column, `<ul>` of the three lines, with a small pulsing copper dot (static under reduced motion).
  - `main.ts`: after bootstrap, one `console.log` with `%c` styles: a 5-line ASCII "DM", "Hi, fellow developer 👋 Curious how this was built? Let's talk:", `PROFILE.email`, "Tip: press ⌘K / Ctrl+K".
- [ ] **Step 2: Verify** — `npm test` green; page shows Now block in EN/FR/ES; console shows the message once.
- [ ] **Step 3: Commit** — `feat: Now block and console greeting`

### Task 9: Go live on Cloudflare Pages

**Files:**
- Modify: `README.md` (Getting started: `ng serve --port 4300` + `npm run dev:pages`; Deploy and custom-domain sections rewritten for Cloudflare Pages Git integration, Workers AI binding from `wrangler.toml`, `npm test` now includes `node --test scripts/`)
- Delete: `.github/workflows/*.yml` (only after Step 3 passes)

- [ ] **Step 1: Push** — Deiby has connected the repo (build `npm run build`, output `dist/portfolio/browser`). Push `main`; confirm the deployment succeeds with `npx wrangler pages deployment list --project-name <project>` (latest status `success`).
- [ ] **Step 2: AI binding** — If the dashboard does not show the `AI` binding from `wrangler.toml`, add it under Settings → Bindings → Workers AI (`AI`) and redeploy.
- [ ] **Step 3: Verify production**
  - `curl -s $SITE_URL/fr/ | grep -o '<html lang="[a-z]*"'` → `lang="fr"`; `curl -sI $SITE_URL/fr` → 200 or a redirect to `/fr/` (if Pages serves `/fr` without slash as canonical, update `localizeHead` paths and Task 1 tests to match, rebuild).
  - `curl -s -o /dev/null -w '%{http_code}' $SITE_URL/og.png` → 200.
  - `curl -sN -X POST $SITE_URL/api/chat -H 'content-type: application/json' -d '{"lang":"en","messages":[{"role":"user","content":"What does Deiby do?"}]}' | head -5` → SSE data lines.
  - Browser: Lighthouse (mobile) performance and SEO not lower than the GitHub Pages baseline (run baseline first); ⌘K, chat, print-CV work in EN/FR/ES; no console errors.
  - LinkedIn Post Inspector (Deiby runs it) shows the OG image.
- [ ] **Step 4: Remove GitHub Pages** — delete the workflow, update README, commit `chore: move hosting to Cloudflare Pages`. Tell Deiby to disable Pages in the GitHub repo settings (or keep it; it stops updating).
