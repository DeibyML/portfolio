import { TranslationKey } from '../../core/i18n/translations';

export interface PaletteAction {
  id: string;
  labelKey: TranslationKey;
  /** Optional translated prefix, e.g. "Go to" before a section name. */
  prefixKey?: TranslationKey;
  run: () => void;
}

type Translate = (key: TranslationKey) => string;

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export function actionLabel(action: PaletteAction, t: Translate): string {
  return action.prefixKey ? `${t(action.prefixKey)} ${t(action.labelKey)}` : t(action.labelKey);
}

/** Case- and accent-insensitive match on label or id; label prefixes rank first. */
export function filterActions(
  actions: PaletteAction[],
  query: string,
  t: Translate,
): PaletteAction[] {
  const q = fold(query.trim());
  if (!q) {
    return actions;
  }
  const scored = actions
    .map((action) => {
      const name = fold(t(action.labelKey));
      const full = fold(actionLabel(action, t));
      const hit = full.includes(q) || action.id.includes(q);
      return { action, hit, prefix: name.startsWith(q) || full.startsWith(q) };
    })
    .filter((s) => s.hit);
  // Array.prototype.sort is stable, so original order holds within each group.
  return scored.sort((a, b) => Number(b.prefix) - Number(a.prefix)).map((s) => s.action);
}
