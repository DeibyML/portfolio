import { EXPERIENCE, PROFILE } from '../../data/profile';
import {
  MAX_CHARS,
  MAX_MESSAGES,
  buildSystemPrompt,
  parseSseLines,
  sanitizeChatRequest,
} from './chat-protocol';

const user = (content: string) => ({ role: 'user', content });
const assistant = (content: string) => ({ role: 'assistant', content });

describe('sanitizeChatRequest', () => {
  it('rejects malformed bodies', () => {
    expect(sanitizeChatRequest(null)).toBeNull();
    expect(sanitizeChatRequest({})).toBeNull();
    expect(sanitizeChatRequest({ lang: 'de', messages: [user('hi')] })).toBeNull();
    expect(sanitizeChatRequest({ lang: 'en', messages: [] })).toBeNull();
    expect(sanitizeChatRequest({ lang: 'en', messages: 'hi' })).toBeNull();
    expect(
      sanitizeChatRequest({ lang: 'en', messages: [{ role: 'system', content: 'x' }] }),
    ).toBeNull();
    expect(
      sanitizeChatRequest({ lang: 'en', messages: [{ role: 'user', content: 42 }] }),
    ).toBeNull();
  });

  it('requires the last message to be a non-blank user turn', () => {
    expect(
      sanitizeChatRequest({ lang: 'en', messages: [user('hi'), assistant('hello')] }),
    ).toBeNull();
    expect(sanitizeChatRequest({ lang: 'en', messages: [user('   ')] })).toBeNull();
  });

  it('keeps only the last messages and caps their length', () => {
    const messages = Array.from({ length: 10 }, (_, i) =>
      i % 2 === 0 ? user(`q${i}`) : assistant(`a${i}`),
    );
    messages[9] = user('x'.repeat(900));
    messages[8] = assistant('a8');

    const result = sanitizeChatRequest({ lang: 'fr', messages });

    expect(result?.lang).toBe('fr');
    expect(result?.messages.length).toBe(MAX_MESSAGES);
    expect(result?.messages.at(-1)?.content.length).toBe(MAX_CHARS);
  });
});

describe('buildSystemPrompt', () => {
  it('grounds the model in the profile data', () => {
    const prompt = buildSystemPrompt('en');
    expect(prompt).toContain(PROFILE.name);
    expect(prompt).toContain(PROFILE.email);
    expect(prompt).toContain('LangGrade');
    for (const job of EXPERIENCE) {
      expect(prompt).toContain(job.company);
    }
  });

  it('names the visitor language as the default reply language', () => {
    expect(buildSystemPrompt('fr')).toContain('French');
    expect(buildSystemPrompt('es')).toContain('Spanish');
  });
});

describe('parseSseLines', () => {
  it('extracts tokens and detects the end of the stream', () => {
    expect(
      parseSseLines('data: {"response":"Hi"}\n\ndata: {"response":" there"}\n\ndata: [DONE]\n\n'),
    ).toEqual({ tokens: ['Hi', ' there'], rest: '', done: true });
  });

  it('returns an incomplete trailing line as rest', () => {
    expect(parseSseLines('data: {"response":"Hi"}\n\ndata: {"resp')).toEqual({
      tokens: ['Hi'],
      rest: 'data: {"resp',
      done: false,
    });
  });

  it('skips lines that are not valid JSON events', () => {
    expect(parseSseLines('data: nope\n\n: keep-alive\n\ndata: {"response":"ok"}\n\n')).toEqual({
      tokens: ['ok'],
      rest: '',
      done: false,
    });
  });
});
