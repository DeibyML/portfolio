import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import {
  EDUCATION,
  EXPERIENCE,
  LANGUAGES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  formatPeriod,
} from '../../data/profile';
import { SITE_URL } from '../../data/site';

const bare = (url: string) => url.replace(/^https?:\/\//, '');

/**
 * Print-only résumé built from the same data as the site, in the current
 * language. Hidden on screen; `printCv()` (or ⌘P) prints only this.
 */
@Component({
  selector: 'app-cv',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header>
      <h1>{{ profile.fullName }}</h1>
      <p class="role">{{ i18n.t('hero.role') }} · {{ i18n.t('hero.location') }}</p>
      <p class="contact">
        {{ profile.email }} · {{ bare(profile.linkedin) }} · {{ bare(profile.github) }} ·
        {{ bare(site) }}
      </p>
    </header>

    <section>
      <h2>{{ i18n.t('cv.profile') }}</h2>
      <p>{{ i18n.t('about.p1') }}</p>
    </section>

    <section class="cv-experience">
      <h2>{{ i18n.t('cv.experience') }}</h2>
      @for (job of experience; track job.company) {
        <article class="cv-job">
          <div class="line">
            <strong>{{ i18n.t(job.roleKey) }}</strong>
            <span>{{ period(job.start, job.end) }}</span>
          </div>
          <p class="meta">{{ job.company }} · {{ job.location }}</p>
          <p>{{ i18n.t(job.summaryKey) }}</p>
          <p class="meta">{{ job.stack.join(' · ') }}</p>
        </article>
      }
    </section>

    <section>
      <h2>{{ i18n.t('cv.projects') }}</h2>
      @for (project of projects; track project.name) {
        <article class="cv-item">
          <div class="line">
            <span>
              <strong>{{ project.name }}</strong>
              <span class="meta"> · {{ bare(project.liveUrl ?? project.repoUrl ?? '') }}</span>
            </span>
            <span>{{ project.year }}</span>
          </div>
          <p>{{ i18n.t(project.descKey) }}</p>
        </article>
      }
    </section>

    <section>
      <h2>{{ i18n.t('cv.skills') }}</h2>
      @for (group of skills; track group.labelKey) {
        <p>
          <strong>{{ i18n.t(group.labelKey) }}:</strong>
          {{ skillNames(group.skills) }}
        </p>
      }
    </section>

    <div class="cols">
      <section>
        <h2>{{ i18n.t('cv.education') }}</h2>
        @for (entry of education; track entry.school) {
          <p>
            <strong>{{ i18n.t(entry.degreeKey) }}</strong
            ><br />
            <span class="meta">{{ entry.school }} · {{ entry.years }}</span>
          </p>
        }
      </section>
      <section>
        <h2>{{ i18n.t('cv.languages') }}</h2>
        @for (lang of languages; track lang.nameKey) {
          <p>{{ i18n.t(lang.nameKey) }}: {{ i18n.t(lang.levelKey) }}</p>
        }
      </section>
    </div>
  `,
  styles: `
    :host {
      display: none;
      color: #111;
      background: #fff;
      font: 9.5pt/1.4 var(--font-body);
    }
    @media print {
      :host {
        display: block;
      }
    }
    h1 {
      font: 400 24pt/1.1 var(--font-display);
    }
    h2 {
      font: 600 8.5pt var(--font-mono);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #9a4f22;
      border-bottom: 0.5pt solid #ccc;
      padding-bottom: 2pt;
      margin: 10pt 0 5pt;
    }
    .role {
      font-weight: 500;
      margin-top: 3pt;
    }
    .contact,
    .meta {
      color: #555;
      font-size: 8.5pt;
    }
    .cv-job,
    .cv-item {
      break-inside: avoid;
      margin-bottom: 5pt;
    }
    .line {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
    }
    p + p {
      margin-top: 2pt;
    }
    .cols {
      display: grid;
      grid-template-columns: 3fr 2fr;
      gap: 18pt;
    }
  `,
})
export class Cv {
  protected readonly i18n = inject(I18nService);
  protected readonly profile = PROFILE;
  protected readonly site = SITE_URL;
  protected readonly experience = EXPERIENCE;
  protected readonly projects = PROJECTS;
  protected readonly skills = SKILL_GROUPS;
  protected readonly education = EDUCATION;
  protected readonly languages = LANGUAGES;
  protected readonly bare = bare;

  protected period(start: number, end: number | null): string {
    return formatPeriod(start, end, this.i18n.t('exp.now'));
  }

  protected skillNames(skills: { name: string }[]): string {
    return skills.map((s) => s.name).join(', ');
  }
}
