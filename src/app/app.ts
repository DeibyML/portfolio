import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from './core/i18n/i18n.service';
import { Footer } from './layout/footer/footer';
import { Header } from './layout/header/header';
import { About } from './sections/about/about';
import { Contact } from './sections/contact/contact';
import { Experience } from './sections/experience/experience';
import { Hero } from './sections/hero/hero';
import { Projects } from './sections/projects/projects';
import { Skills } from './sections/skills/skills';
import { Cursor } from './shared/cursor';
import { UiState } from './core/ui-state';
import { ChatLauncher } from './features/chat/chat-launcher';
import { ChatPanel } from './features/chat/chat-panel';
import { Cv } from './features/cv/cv';
import { Palette } from './features/palette/palette';

/** Single-page shell: fixed header, storytelling sections, footer. */
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:keydown)': 'onKeydown($event)' },
  imports: [
    Header,
    Hero,
    About,
    Experience,
    Projects,
    Skills,
    Contact,
    Footer,
    Cursor,
    Cv,
    ChatLauncher,
    ChatPanel,
    Palette,
  ],
  template: `
    <a class="skip-link" href="#main">{{ i18n.t('a11y.skip') }}</a>
    <app-header />
    <main id="main" tabindex="-1">
      <app-hero />
      <app-about />
      <app-experience />
      <app-projects />
      <app-skills />
      <app-contact />
    </main>
    <app-footer />
    <app-cursor />
    <app-cv />
    <app-chat-launcher />
    @defer (when ui.chatOpen()) {
      <app-chat-panel />
    }
    @defer (when ui.paletteOpen()) {
      <app-palette />
    }
  `,
})
export class App {
  protected readonly i18n = inject(I18nService);
  protected readonly ui = inject(UiState);

  /** ⌘K / Ctrl+K toggles the command palette from anywhere, text fields included. */
  protected onKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.ui.paletteOpen.update((open) => !open);
    }
  }
}
