import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { EXPERIENCE, formatPeriod } from '../../data/profile';
import { RevealDirective } from '../../shared/reveal.directive';
import { SectionHeading } from '../../shared/section-heading';

@Component({
  selector: 'app-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective, SectionHeading],
  templateUrl: './experience.html',
  styleUrl: './experience.scss',
})
export class Experience {
  protected readonly i18n = inject(I18nService);
  protected readonly entries = EXPERIENCE;

  protected period(start: number, end: number | null): string {
    return formatPeriod(start, end, this.i18n.t('exp.now'));
  }
}
