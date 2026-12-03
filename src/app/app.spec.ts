import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { I18nService } from './core/i18n/i18n.service';
import { UiState } from './core/ui-state';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    localStorage.clear();
  });

  it('renders the hero with the default (English) language', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent).toContain('Deiby');
    expect(el.textContent).toContain('Senior Fullstack Software Engineer');
  });

  it('re-renders every section when the language changes', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    TestBed.inject(I18nService).setLang('es');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Ingeniero de software fullstack senior');
    expect(document.documentElement.lang).toBe('es');
  });
});

describe('App shortcuts', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    localStorage.clear();
  });

  it.each([{ metaKey: true }, { ctrlKey: true }])(
    'opens the command palette with %o + K',
    async (mod) => {
      const fixture = TestBed.createComponent(App);
      await fixture.whenStable();
      const event = new KeyboardEvent('keydown', {
        key: 'k',
        ...mod,
        bubbles: true,
        cancelable: true,
      });

      window.dispatchEvent(event);

      expect(TestBed.inject(UiState).paletteOpen()).toBe(true);
      expect(event.defaultPrevented).toBe(true);
    },
  );

  it('does not jump to a section when a number is typed in a text field', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    const input = document.body.appendChild(document.createElement('input'));

    input.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));

    expect(scroll).not.toHaveBeenCalled();
    input.remove();
  });
});
