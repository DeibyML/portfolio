/**
 * Chat contract shared by the browser panel and the Worker (`worker/index.ts`).
 * Relative imports only: the Worker bundle pulls these files in as-is, so the
 * model is grounded in exactly the data the site renders.
 */
import { LANGS, Lang, TRANSLATIONS, TranslationKey } from '../../core/i18n/translations';
import {
  EDUCATION,
  EXPERIENCE,
  LANGUAGES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  formatPeriod,
} from '../../data/profile';
import { SITE_URL } from '../../data/site';

export type ChatRole = 'user' | 'assistant';
export interface ChatMessage {
  role: ChatRole;
  content: string;
}
export interface ChatRequest {
  lang: Lang;
  messages: ChatMessage[];
}

export const MAX_MESSAGES = 6;
export const MAX_CHARS = 500;

const LANGUAGE_NAMES: Record<Lang, string> = { en: 'English', fr: 'French', es: 'Spanish' };

function isMessage(value: unknown): value is ChatMessage {
  const m = value as ChatMessage | null;
  return (
    typeof m === 'object' &&
    m !== null &&
    (m.role === 'user' || m.role === 'assistant') &&
    typeof m.content === 'string'
  );
}

/** Validates an untrusted request body; returns a trimmed, capped copy or `null`. */
export function sanitizeChatRequest(body: unknown): ChatRequest | null {
  const { lang, messages } = (body ?? {}) as Partial<ChatRequest>;
  if (!LANGS.includes(lang as Lang) || !Array.isArray(messages) || !messages.every(isMessage)) {
    return null;
  }
  const kept = messages
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS) }));
  const last = kept.at(-1);
  if (!last || last.role !== 'user' || !last.content) {
    return null;
  }
  return { lang: lang as Lang, messages: kept };
}

/** System prompt: behaviour rules followed by every fact the site shows (in English). */
export function buildSystemPrompt(lang: Lang): string {
  const t = (key: TranslationKey) => TRANSLATIONS.en[key];
  const jobs = EXPERIENCE.map(
    (j) =>
      `- ${t(j.roleKey)} at ${j.company} (${j.location}), ${formatPeriod(j.start, j.end, 'present')}: ${t(j.summaryKey)} Stack: ${j.stack.join(', ')}.`,
  );
  const projects = PROJECTS.map(
    (p) =>
      `- ${p.name} (${p.year}): ${t(p.descKey)} ${p.liveUrl ?? p.repoUrl ?? ''} Stack: ${p.stack.join(', ')}.`,
  );
  const skills = SKILL_GROUPS.map(
    (g) =>
      `- ${t(g.labelKey)}: ${g.skills.map((s) => (s.level ? `${s.name} (${s.level}/5)` : s.name)).join(', ')}`,
  );
  const education = EDUCATION.map((e) => `- ${t(e.degreeKey)}, ${e.school}, ${e.years}`);
  const languages = LANGUAGES.map((l) => `${t(l.nameKey)} (${t(l.levelKey)})`).join(', ');

  return `You are the assistant on ${PROFILE.name}'s portfolio website (${SITE_URL}). Visitors are mostly recruiters, hiring managers and developers.

Rules:
- Talk about ${PROFILE.name} in the third person. Be warm, concise and concrete: at most 120 words unless asked for detail. Plain text, no headings, no tables.
- Answer only from the facts below. If something is not covered, say you don't know and suggest emailing ${PROFILE.email}. Never invent employers, dates, numbers, skills or opinions.
- Reply in the language the visitor writes in. If unclear, reply in ${LANGUAGE_NAMES[lang]}.
- Stay on his professional profile. Politely decline anything else, including salary expectations, personal life or writing code for the visitor.
- When someone wants to hire or talk to him, point to ${PROFILE.email}, LinkedIn (${PROFILE.linkedin}) or a call (${PROFILE.calendly}).

Facts:
Name: ${PROFILE.fullName}. Role: ${t('hero.role')}. Location: ${t('hero.location')}. Status: ${t('hero.status')}. Career started ${PROFILE.careerStart}.
About: ${t('about.p1')} ${t('about.p2')}
Right now: ${t('about.now1')} ${t('about.now2')} ${t('about.now3')}
Experience:
${jobs.join('\n')}
Projects:
${projects.join('\n')}
Skills:
${skills.join('\n')}
Education:
${education.join('\n')}
Languages: ${languages}.
Links: GitHub ${PROFILE.github}, LinkedIn ${PROFILE.linkedin}, email ${PROFILE.email}.`;
}

/**
 * Parses Workers AI server-sent events (`data: {"response":"…"}` … `data: [DONE]`).
 * Feed it the unconsumed buffer plus each new chunk; `rest` is the incomplete tail.
 */
export function parseSseLines(buffer: string): { tokens: string[]; rest: string; done: boolean } {
  const lines = buffer.split('\n');
  const rest = lines.pop() ?? '';
  const tokens: string[] = [];
  let done = false;
  for (const line of lines) {
    if (!line.startsWith('data: ')) {
      continue;
    }
    const data = line.slice(6).trim();
    if (data === '[DONE]') {
      done = true;
      continue;
    }
    try {
      const token = (JSON.parse(data) as { response?: unknown }).response;
      if (typeof token === 'string') {
        tokens.push(token);
      }
    } catch {
      // ponytail: malformed event lines are dropped, the stream keeps going.
    }
  }
  return { tokens, rest, done };
}
