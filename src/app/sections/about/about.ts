import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslationKey } from '../../core/i18n/translations';
import { EDUCATION, EXPERIENCE, LANGUAGES, PROFILE, SKILL_GROUPS } from '../../data/profile';
import { CountupDirective } from '../../shared/countup.directive';
import { DotMeter } from '../../shared/dot-meter';
import { RevealDirective } from '../../shared/reveal.directive';
import { SectionHeading } from '../../shared/section-heading';

@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective, SectionHeading, DotMeter, CountupDirective],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  protected readonly i18n = inject(I18nService);
  protected readonly education = EDUCATION;

  protected readonly languages = LANGUAGES;

  /** Headline numbers, derived from the data rather than hardcoded. */
  protected readonly stats: { value: string; labelKey: TranslationKey }[] = [
    { value: `${new Date().getFullYear() - PROFILE.careerStart}+`, labelKey: 'stats.years' },
    { value: `${EXPERIENCE.length}`, labelKey: 'stats.companies' },
    { value: `${SKILL_GROUPS.flatMap((group) => group.skills).length}`, labelKey: 'stats.skills' },
    { value: `${this.languages.length}`, labelKey: 'stats.languages' },
  ];
}
