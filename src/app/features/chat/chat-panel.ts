import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslationKey } from '../../core/i18n/translations';
import { UiState } from '../../core/ui-state';
import { PROFILE } from '../../data/profile';
import { ChatMessage, MAX_CHARS, parseSseLines } from './chat-protocol';

const STARTERS: TranslationKey[] = ['chat.q1', 'chat.q2', 'chat.q3'];

/** "Ask my AI" dialog. Loaded on demand (`@defer`) the first time the chat opens. */
@Component({
  selector: 'app-chat-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'dialog',
    'aria-labelledby': 'chat-title',
    '[class.open]': 'ui.chatOpen()',
    '[attr.aria-hidden]': '!ui.chatOpen()',
    '(document:keydown.escape)': 'onEscape()',
    '(keydown.tab)': 'trapFocus($event)',
    '(keydown.shift.tab)': 'trapFocus($event)',
  },
  template: `
    <header>
      <h2 id="chat-title" class="mono">✦ {{ i18n.t('chat.title') }}</h2>
      <button
        type="button"
        class="close"
        (click)="close()"
        [attr.aria-label]="i18n.t('chat.close')"
      >
        ×
      </button>
    </header>

    <div class="log" aria-live="polite">
      <p class="intro">{{ i18n.t('chat.intro') }}</p>
      @for (message of messages(); track $index) {
        <p class="msg" [class]="message.role">
          @if (message.content) {
            <span class="text">{{ message.content.trim() }}</span>
          } @else {
            <span class="typing" aria-hidden="true"><i></i><i></i><i></i></span>
          }
        </p>
      }
      @if (failed()) {
        <p class="offline">
          {{ i18n.t('chat.offline') }}
          <a [href]="'mailto:' + email">{{ email }}</a>
        </p>
      }
      @if (!messages().length) {
        <div class="chips">
          @for (key of starters; track key) {
            <button type="button" class="chip" (click)="send(i18n.t(key))">
              {{ i18n.t(key) }}
            </button>
          }
        </div>
      }
    </div>

    <form (submit)="$event.preventDefault(); send(draft())">
      <textarea
        #input
        rows="2"
        [maxLength]="maxChars"
        [value]="draft()"
        [disabled]="pending()"
        [placeholder]="i18n.t('chat.placeholder')"
        [attr.aria-label]="i18n.t('chat.placeholder')"
        (input)="draft.set(input.value)"
        (keydown.enter)="onEnter($event)"
      ></textarea>
      <button type="submit" class="send" [disabled]="pending() || !draft().trim()">
        {{ i18n.t('chat.send') }} ↑
      </button>
    </form>

    <p class="foot mono">
      {{ i18n.t('chat.disclaimer') }}
      <a [href]="'mailto:' + email">{{ i18n.t('chat.email') }}</a>
    </p>
  `,
  styles: `
    :host {
      position: fixed;
      z-index: 200;
      right: 1.25rem;
      bottom: 5rem;
      width: min(380px, calc(100vw - 2.5rem));
      height: min(560px, calc(100dvh - 7rem));
      display: none;
      flex-direction: column;
      background: var(--ink-raised);
      color: var(--cream);
      border: 1px solid var(--ink-border);
      border-radius: 16px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
      overflow: hidden;
    }
    :host(.open) {
      display: flex;
    }
    @media (prefers-reduced-motion: no-preference) {
      :host(.open) {
        animation: rise 0.35s var(--ease-out);
      }
    }
    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
    }
    @media (max-width: 640px) {
      :host {
        inset: 0;
        width: auto;
        height: auto;
        border-radius: 0;
      }
    }
    @media print {
      :host {
        display: none !important;
      }
    }
    header,
    form {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      padding: 0.9rem 1rem;
    }
    header {
      justify-content: space-between;
      border-bottom: 1px solid var(--ink-border);
    }
    h2 {
      font-size: 0.8rem;
      letter-spacing: 0.08em;
      color: var(--copper);
    }
    button {
      font: inherit;
      color: inherit;
      background: none;
      border: 0;
      cursor: pointer;
    }
    .close {
      font-size: 1.4rem;
      line-height: 1;
      color: var(--cream-dim);
    }
    .log {
      flex: 1;
      overflow-y: auto;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      font-size: 0.92rem;
    }
    .intro,
    .foot {
      color: var(--cream-dim);
    }
    .text {
      white-space: pre-wrap;
    }
    .msg {
      padding: 0.6rem 0.85rem;
      border-radius: 12px;
      max-width: 88%;
    }
    .user {
      align-self: flex-end;
      background: var(--copper-soft);
    }
    .assistant {
      align-self: flex-start;
      border: 1px solid var(--ink-border);
    }
    .offline {
      color: var(--copper);
    }
    a {
      color: var(--copper);
      text-decoration: underline;
    }
    .chips {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      align-items: flex-start;
    }
    .chip {
      text-align: left;
      padding: 0.5rem 0.8rem;
      border: 1px solid var(--ink-border);
      border-radius: 99px;
      transition: border-color 0.2s;
      &:hover {
        border-color: var(--copper);
      }
    }
    form {
      border-top: 1px solid var(--ink-border);
    }
    textarea {
      flex: 1;
      resize: none;
      font: inherit;
      color: inherit;
      background: transparent;
      border: 0;
      outline: none;
    }
    .send {
      font-family: var(--font-mono);
      font-size: 0.75rem;
      padding: 0.55rem 0.9rem;
      border-radius: 99px;
      background: var(--copper);
      color: var(--ink);
      &:disabled {
        opacity: 0.4;
        cursor: default;
      }
    }
    .foot {
      font-size: 0.68rem;
      padding: 0 1rem 0.8rem;
    }
    .typing i {
      display: inline-block;
      width: 5px;
      height: 5px;
      margin-right: 3px;
      border-radius: 50%;
      background: var(--cream-dim);
      animation: blink 1s infinite alternate;
      &:nth-child(2) {
        animation-delay: 0.2s;
      }
      &:nth-child(3) {
        animation-delay: 0.4s;
      }
    }
    @keyframes blink {
      to {
        opacity: 0.2;
      }
    }
  `,
})
export class ChatPanel {
  protected readonly i18n = inject(I18nService);
  protected readonly ui = inject(UiState);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly input = viewChild.required<ElementRef<HTMLTextAreaElement>>('input');

  protected readonly email = PROFILE.email;
  protected readonly maxChars = MAX_CHARS;
  protected readonly starters = STARTERS;
  protected readonly messages = signal<ChatMessage[]>([]);
  protected readonly draft = signal('');
  protected readonly pending = signal(false);
  protected readonly failed = signal(false);

  private readonly injector = inject(Injector);

  constructor() {
    effect(() => {
      if (this.ui.chatOpen()) {
        this.focusInput();
      }
    });
  }

  /** Focus after the next render, once `disabled` and visibility have been applied. */
  private focusInput(): void {
    afterNextRender(() => this.input().nativeElement.focus(), { injector: this.injector });
  }

  protected onEnter(event: Event): void {
    if (!(event as KeyboardEvent).shiftKey) {
      event.preventDefault();
      void this.send(this.draft());
    }
  }

  protected async send(text: string): Promise<void> {
    const content = text.trim();
    if (!content || this.pending()) {
      return;
    }
    const history: ChatMessage[] = [...this.messages(), { role: 'user', content }];
    this.messages.set([...history, { role: 'assistant', content: '' }]);
    this.draft.set('');
    this.failed.set(false);
    this.pending.set(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ lang: this.i18n.lang(), messages: history }),
      });
      if (!res.ok || !res.body) {
        throw new Error(`chat: HTTP ${res.status}`);
      }
      await this.stream(res.body);
      if (!this.messages().at(-1)?.content.trim()) {
        throw new Error('chat: empty answer');
      }
    } catch {
      this.failed.set(true);
    } finally {
      // Drop the assistant bubble if nothing arrived; keep partial answers.
      this.messages.update((list) => list.filter((m) => m.content));
      this.pending.set(false);
      this.focusInput();
    }
  }

  private async stream(body: ReadableStream<Uint8Array>): Promise<void> {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) {
        return;
      }
      const parsed = parseSseLines(buffer + decoder.decode(value, { stream: true }));
      buffer = parsed.rest;
      if (parsed.tokens.length) {
        const text = parsed.tokens.join('');
        this.messages.update((list) => {
          const last = list[list.length - 1];
          return [...list.slice(0, -1), { ...last, content: last.content + text }];
        });
      }
      if (parsed.done) {
        return;
      }
    }
  }

  /** Returns nothing on purpose: a `false` result would make Angular preventDefault the key. */
  protected onEscape(): void {
    // Escape belongs to the palette while it is open on top of the chat.
    if (this.ui.chatOpen() && !this.ui.paletteOpen()) {
      this.close();
    }
  }

  protected close(): void {
    this.ui.chatOpen.set(false);
    // The launcher is hidden on phones while the chat is open: focus it once it is back.
    afterNextRender(() => document.querySelector<HTMLElement>('.chat-launcher')?.focus(), {
      injector: this.injector,
    });
  }

  /** Keeps Tab focus inside the open dialog. */
  protected trapFocus(event: Event): void {
    const focusable = [
      ...this.host.nativeElement.querySelectorAll<HTMLElement>(
        'button:not(:disabled), textarea:not(:disabled), a[href]',
      ),
    ];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const back = (event as KeyboardEvent).shiftKey;
    if (back && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!back && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
