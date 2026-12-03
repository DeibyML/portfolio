import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { ThemeService } from '../../core/theme.service';
import { UiState } from '../../core/ui-state';
import { PROFILE, PROJECTS } from '../../data/profile';
import { printCv } from '../../shared/print-cv';
import { scrollToSection } from '../../shared/scroll-to';
import { PaletteAction, actionLabel, filterActions } from './palette-actions';

const openTab = (url: string) => window.open(url, '_blank', 'noopener');

/** ⌘K / Ctrl+K command palette on a native modal <dialog>. Loaded on first open. */
@Component({
  selector: 'app-palette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog #dialog (close)="ui.paletteOpen.set(false)" (click)="onBackdrop($event)">
      <div class="box">
        <input
          #input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-autocomplete="list"
          [attr.aria-activedescendant]="results().length ? 'palette-' + active() : null"
          [attr.aria-label]="i18n.t('palette.placeholder')"
          [placeholder]="i18n.t('palette.placeholder')"
          [value]="query()"
          (input)="query.set(input.value); active.set(0)"
          (keydown)="onKeydown($event)"
        />
        <ul id="palette-list" role="listbox">
          @for (action of results(); track action.id; let i = $index) {
            <li
              role="option"
              [id]="'palette-' + i"
              [class.active]="i === active()"
              [attr.aria-selected]="i === active()"
              (mousemove)="active.set(i)"
              (click)="run(action)"
            >
              {{ label(action) }}
              @if (action.id === 'copy-email' && copied()) {
                <span class="mono hint">{{ i18n.t('palette.copied') }}</span>
              }
            </li>
          } @empty {
            <li class="empty">{{ i18n.t('palette.empty') }}</li>
          }
        </ul>
      </div>
    </dialog>
  `,
  styles: `
    dialog {
      margin: 14vh auto auto;
      width: min(560px, calc(100vw - 2rem));
      padding: 0;
      border: 1px solid var(--ink-border);
      border-radius: 14px;
      background: var(--ink-raised);
      color: var(--cream);
      box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
    }
    dialog::backdrop {
      background: rgba(var(--ink-rgb), 0.6);
      backdrop-filter: blur(4px);
    }
    @media (prefers-reduced-motion: no-preference) {
      dialog[open] {
        animation: pop 0.25s var(--ease-out);
      }
    }
    @keyframes pop {
      from {
        opacity: 0;
        transform: translateY(-8px) scale(0.98);
      }
    }
    input {
      width: 100%;
      padding: 1.1rem 1.25rem;
      font: inherit;
      font-size: 1rem;
      color: inherit;
      background: none;
      border: 0;
      border-bottom: 1px solid var(--ink-border);
      outline: none;
    }
    ul {
      list-style: none;
      max-height: 50vh;
      overflow-y: auto;
      padding: 0.4rem;
    }
    li {
      display: flex;
      justify-content: space-between;
      padding: 0.65rem 0.9rem;
      border-radius: 8px;
      cursor: pointer;
    }
    .active {
      background: var(--copper-soft);
      color: var(--copper);
    }
    .empty {
      color: var(--cream-dim);
      cursor: default;
    }
    .hint {
      font-size: 0.75rem;
    }
  `,
})
export class Palette {
  protected readonly i18n = inject(I18nService);
  protected readonly ui = inject(UiState);
  private readonly theme = inject(ThemeService);
  private readonly injector = inject(Injector);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  protected readonly query = signal('');
  protected readonly active = signal(0);
  protected readonly copied = signal(false);

  private readonly actions: PaletteAction[] = [
    ...(['about', 'experience', 'projects', 'skills', 'contact'] as const).map((section) => ({
      id: section,
      prefixKey: 'palette.goTo' as const,
      labelKey: `nav.${section}` as const,
      run: () => scrollToSection(`#${section}`),
    })),
    { id: 'chat-ai', labelKey: 'chat.open', run: () => this.ui.chatOpen.set(true) },
    { id: 'cv', labelKey: 'cv.download', run: () => setTimeout(printCv) },
    { id: 'copy-email', labelKey: 'palette.copyEmail', run: () => this.copyEmail() },
    { id: 'lang-en', labelKey: 'palette.langEn', run: () => this.i18n.setLang('en') },
    { id: 'lang-fr', labelKey: 'palette.langFr', run: () => this.i18n.setLang('fr') },
    { id: 'lang-es', labelKey: 'palette.langEs', run: () => this.i18n.setLang('es') },
    { id: 'theme', labelKey: 'palette.theme', run: () => this.theme.toggle() },
    { id: 'github', labelKey: 'palette.github', run: () => openTab(PROFILE.github) },
    { id: 'linkedin', labelKey: 'palette.linkedin', run: () => openTab(PROFILE.linkedin) },
    {
      id: 'langgrade',
      labelKey: 'palette.langgrade',
      run: () => openTab(PROJECTS.find((p) => p.liveUrl)?.liveUrl ?? PROFILE.github),
    },
    { id: 'calendly', labelKey: 'palette.calendly', run: () => openTab(PROFILE.calendly) },
  ];

  protected readonly results = computed(() =>
    filterActions(this.actions, this.query(), (k) => this.i18n.t(k)),
  );

  constructor() {
    effect(() => {
      const open = this.ui.paletteOpen();
      afterNextRender(
        () => {
          const dialog = this.dialog().nativeElement;
          // ponytail: jsdom lacks showModal; real browsers all have it.
          if (open && !dialog.open && dialog.showModal) {
            this.query.set('');
            this.active.set(0);
            dialog.showModal();
            this.input().nativeElement.focus();
          } else if (!open && dialog.open) {
            dialog.close();
          }
        },
        { injector: this.injector },
      );
    });
  }

  protected label(action: PaletteAction): string {
    return actionLabel(action, (k) => this.i18n.t(k));
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.results().length;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      this.active.update((i) => (count ? (i + step + count) % count : 0));
    } else if (event.key === 'Enter' && count) {
      event.preventDefault();
      this.run(this.results()[this.active()]);
    }
  }

  protected run(action: PaletteAction): void {
    action.run();
    if (action.id !== 'copy-email') {
      this.ui.paletteOpen.set(false);
    }
  }

  protected onBackdrop(event: MouseEvent): void {
    // Clicks on the ::backdrop land on the <dialog> itself, never on its content.
    if (event.target === this.dialog().nativeElement) {
      this.ui.paletteOpen.set(false);
    }
  }

  private async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      this.copied.set(true);
      setTimeout(() => {
        this.copied.set(false);
        this.ui.paletteOpen.set(false);
      }, 1200);
    } catch {
      // Clipboard blocked (permissions, insecure context): fall back to the mail client.
      location.href = `mailto:${PROFILE.email}`;
    }
  }
}
