import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { UiState } from '../../core/ui-state';

/** Floating "Ask my AI" pill. Tiny and eager; the panel itself loads on first open. */
@Component({
  selector: 'app-chat-launcher',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="chat-launcher mono"
      [class.open]="ui.chatOpen()"
      [attr.aria-expanded]="ui.chatOpen()"
      (click)="ui.chatOpen.set(!ui.chatOpen())"
    >
      <span class="spark" aria-hidden="true">✦</span> {{ i18n.t('chat.open') }}
    </button>
  `,
  styles: `
    button {
      position: fixed;
      z-index: 201;
      right: 1.25rem;
      bottom: 1.25rem;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.1rem;
      font-size: 0.78rem;
      letter-spacing: 0.06em;
      color: var(--ink);
      background: var(--copper);
      border: 0;
      border-radius: 99px;
      box-shadow: 0 10px 30px rgba(var(--copper-rgb), 0.35);
      cursor: pointer;
      transition: transform 0.3s var(--ease-out);
      &:hover {
        transform: translateY(-2px);
      }
    }
    @media (max-width: 640px) {
      button.open {
        display: none;
      }
    }
    @media print {
      button {
        display: none;
      }
    }
  `,
})
export class ChatLauncher {
  protected readonly i18n = inject(I18nService);
  protected readonly ui = inject(UiState);
}
