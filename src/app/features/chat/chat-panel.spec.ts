import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/i18n/i18n.service';
import { TRANSLATIONS } from '../../core/i18n/translations';
import { UiState } from '../../core/ui-state';
import { ChatPanel } from './chat-panel';

function sse(...tokens: string[]): Response {
  const body =
    tokens.map((t) => `data: ${JSON.stringify({ response: t })}\n\n`).join('') + 'data: [DONE]\n\n';
  const bytes = new TextEncoder().encode(body);
  return new Response(
    new ReadableStream({
      start(controller) {
        controller.enqueue(bytes.slice(0, 10));
        controller.enqueue(bytes.slice(10));
        controller.close();
      },
    }),
    { status: 200 },
  );
}

describe('ChatPanel', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    localStorage.clear();
    history.replaceState(null, '', '/');
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => vi.unstubAllGlobals());

  async function render() {
    const fixture = TestBed.createComponent(ChatPanel);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  function sentBody(call = 0) {
    return JSON.parse(fetchMock.mock.calls[call][1].body as string);
  }

  it('sends a starter question to /api/chat', async () => {
    fetchMock.mockResolvedValue(sse('ok'));
    const { fixture, el } = await render();

    el.querySelector<HTMLButtonElement>('.chip')!.click();
    await fixture.whenStable();

    expect(fetchMock.mock.calls[0][0]).toBe('/api/chat');
    expect(sentBody()).toEqual({
      lang: 'en',
      messages: [{ role: 'user', content: TRANSLATIONS.en['chat.q1'] }],
    });
  });

  it('streams the answer into one assistant message', async () => {
    fetchMock.mockResolvedValue(sse('Hello', ' there'));
    const { fixture, el } = await render();

    el.querySelector<HTMLButtonElement>('.chip')!.click();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(el.querySelector('.msg.assistant')?.textContent?.trim()).toBe('Hello there');
    });
    expect(el.querySelectorAll('.msg.assistant').length).toBe(1);
  });

  it.each([
    ['a network error', () => Promise.reject(new TypeError('offline'))],
    ['a 503', () => Promise.resolve(new Response('{}', { status: 503 }))],
  ])('shows the offline message on %s', async (_, reply) => {
    fetchMock.mockImplementation(reply);
    const { fixture, el } = await render();

    el.querySelector<HTMLButtonElement>('.chip')!.click();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(el.textContent).toContain(TRANSLATIONS.en['chat.offline']);
    });
    expect(el.querySelector('.offline a[href^="mailto:"]')).not.toBeNull();
    expect(el.querySelector('textarea')!.disabled).toBe(false);
  });

  it('disables send for blank input and caps its length', async () => {
    const { fixture, el } = await render();
    const textarea = el.querySelector('textarea')!;
    const send = el.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    textarea.value = '   ';
    textarea.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(send.disabled).toBe(true);
    expect(textarea.maxLength).toBe(500);
  });

  it('sends the current site language', async () => {
    fetchMock.mockResolvedValue(sse('ok'));
    const { fixture, el } = await render();
    TestBed.inject(I18nService).setLang('fr');
    await fixture.whenStable();

    el.querySelector<HTMLButtonElement>('.chip')!.click();
    await fixture.whenStable();

    expect(sentBody().lang).toBe('fr');
    expect(sentBody().messages[0].content).toBe(TRANSLATIONS.fr['chat.q1']);
  });

  it('closes on Escape even when focus has left the panel', async () => {
    const ui = TestBed.inject(UiState);
    ui.chatOpen.set(true);
    await render();
    (document.activeElement as HTMLElement | null)?.blur();

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(ui.chatOpen()).toBe(false);
  });

  it('focuses the input every time the chat reopens', async () => {
    const ui = TestBed.inject(UiState);
    ui.chatOpen.set(true);
    const { fixture, el } = await render();
    document.body.appendChild(el);

    ui.chatOpen.set(false);
    await fixture.whenStable();
    (document.activeElement as HTMLElement | null)?.blur();
    ui.chatOpen.set(true);
    await fixture.whenStable();

    expect(document.activeElement).toBe(el.querySelector('textarea'));
  });

  it('returns focus to the input once the answer has arrived', async () => {
    fetchMock.mockResolvedValue(sse(' Hi'));
    const { fixture, el } = await render();
    document.body.appendChild(el);

    el.querySelector<HTMLButtonElement>('.chip')!.click();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(document.activeElement).toBe(el.querySelector('textarea'));
    });
    expect(el.querySelector('.msg.assistant .text')?.textContent).toBe('Hi');
  });

  it('shows the offline message when the stream ends without any text', async () => {
    fetchMock.mockResolvedValue(sse());
    const { fixture, el } = await render();

    el.querySelector<HTMLButtonElement>('.chip')!.click();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(el.textContent).toContain(TRANSLATIONS.en['chat.offline']);
    });
  });

  it('leaves the chat open when Escape closes the command palette', async () => {
    const ui = TestBed.inject(UiState);
    ui.chatOpen.set(true);
    ui.paletteOpen.set(true);
    await render();

    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.body.dispatchEvent(esc);

    expect(ui.chatOpen()).toBe(true);
    // The palette's native <dialog> must still receive its Escape.
    expect(esc.defaultPrevented).toBe(false);
  });
});
