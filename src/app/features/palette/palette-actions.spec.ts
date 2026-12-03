import { TRANSLATIONS, TranslationKey } from '../../core/i18n/translations';
import { PaletteAction, filterActions } from './palette-actions';

const action = (id: string, labelKey: TranslationKey): PaletteAction => ({
  id,
  labelKey,
  run: () => {},
});

const actions = [
  action('experience', 'nav.experience'),
  action('projects', 'nav.projects'),
  action('lang-fr', 'palette.langFr'),
  action('cv', 'cv.download'),
];
const en = (key: TranslationKey) => TRANSLATIONS.en[key];
const ids = (list: PaletteAction[]) => list.map((a) => a.id);

describe('filterActions', () => {
  it('returns every action in order for an empty query', () => {
    expect(ids(filterActions(actions, '  ', en))).toEqual([
      'experience',
      'projects',
      'lang-fr',
      'cv',
    ]);
  });

  it('matches the translated label, ignoring case and accents', () => {
    expect(ids(filterActions(actions, 'EXPÉRIENCE', en))).toEqual(['experience']);
    expect(ids(filterActions(actions, 'french', en))).toEqual(['lang-fr']);
  });

  it('ranks label prefixes before other matches', () => {
    const list = [action('cv', 'cv.download'), action('contact', 'nav.contact')];
    // "Download CV" only contains "c"; "Contact" starts with it.
    expect(ids(filterActions(list, 'c', en))).toEqual(['contact', 'cv']);
  });

  it('returns nothing when no label matches', () => {
    expect(filterActions(actions, 'zzz', en)).toEqual([]);
  });
});

describe('filterActions ids', () => {
  it('matches the id so English keywords work in every language', () => {
    const list = [action('chat-ai', 'chat.open')];
    const fr = (key: TranslationKey) => TRANSLATIONS.fr[key];
    expect(ids(filterActions(list, 'chat', fr))).toEqual(['chat-ai']);
  });
});
