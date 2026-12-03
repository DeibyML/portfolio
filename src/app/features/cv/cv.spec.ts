import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/i18n/i18n.service';
import { TRANSLATIONS } from '../../core/i18n/translations';
import { EXPERIENCE, PROFILE } from '../../data/profile';
import { SITE_URL } from '../../data/site';
import { Cv } from './cv';

describe('Cv', () => {
  beforeEach(() => {
    localStorage.clear();
    history.replaceState(null, '', '/');
  });

  it('lists every job and the contact details', async () => {
    const fixture = TestBed.createComponent(Cv);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelectorAll('.cv-job').length).toBe(EXPERIENCE.length);
    expect(el.textContent).toContain(PROFILE.email);
    expect(el.textContent).toContain(PROFILE.linkedin.replace('https://', ''));
    expect(el.textContent).toContain(SITE_URL.replace('https://', ''));
  });

  it('follows the site language', async () => {
    const fixture = TestBed.createComponent(Cv);
    TestBed.inject(I18nService).setLang('fr');
    await fixture.whenStable();

    const heading = (fixture.nativeElement as HTMLElement).querySelector('.cv-experience h2');
    expect(heading?.textContent?.trim()).toBe(TRANSLATIONS.fr['cv.experience']);
  });
});
