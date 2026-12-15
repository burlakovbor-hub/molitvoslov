import type {
  CommemorationCard,
  CommemorationCategory,
  CommemorationGroup,
  CommemorationRotationSettings,
} from '../types';

export const LIVING_COMMEMORATION_CATEGORIES: CommemorationCategory[] = [
  'loved_ones',
  'sick',
  'offenders',
  'church',
];

export function getCommemorationGroup(
  card: Pick<CommemorationCard, 'category'>,
): CommemorationGroup {
  return card.category === 'departed' ? 'departed' : 'living';
}

export function partitionCommemorations(cards: CommemorationCard[]): {
  living: CommemorationCard[];
  departed: CommemorationCard[];
} {
  const living: CommemorationCard[] = [];
  const departed: CommemorationCard[] = [];
  for (const card of cards) {
    if (card.category === 'departed') {
      departed.push(card);
    } else {
      living.push(card);
    }
  }
  return { living, departed };
}

function compareCommemorationPriority(
  a: CommemorationCard,
  b: CommemorationCard,
  includePinnedFirst: boolean,
): number {
  if (includePinnedFirst) {
    const aPinned = Boolean(a.pinned);
    const bPinned = Boolean(b.pinned);
    if (aPinned !== bPinned) {
      return aPinned ? -1 : 1;
    }
  }

  if (a.lastPrayedAt === null && b.lastPrayedAt !== null) {
    return -1;
  }
  if (a.lastPrayedAt !== null && b.lastPrayedAt === null) {
    return 1;
  }
  if (
    a.lastPrayedAt !== null &&
    b.lastPrayedAt !== null &&
    a.lastPrayedAt !== b.lastPrayedAt
  ) {
    return a.lastPrayedAt.localeCompare(b.lastPrayedAt);
  }

  if (a.prayedCount !== b.prayedCount) {
    return a.prayedCount - b.prayedCount;
  }

  return a.createdAt.localeCompare(b.createdAt);
}

/**
 * Возвращает все активные имена пользователя для режима «Помянуть всех».
 */
export function selectAllActiveCommemorations(
  cards: CommemorationCard[],
  settings: CommemorationRotationSettings,
): CommemorationCard[] {
  const enabled = new Set(settings.enabledCategories);
  return cards
    .filter((card) => !card.isArchived && enabled.has(card.category))
    .sort((a, b) => {
      if (settings.includePinnedFirst) {
        const aPinned = Boolean(a.pinned);
        const bPinned = Boolean(b.pinned);
        if (aPinned !== bPinned) return aPinned ? -1 : 1;
      }
      return a.createdAt.localeCompare(b.createdAt);
    });
}

/**
 * Выбирает 3–5 карточек для блока ходатайства (мягкая справедливая ротация):
 * закреплённые (pinned) идут первыми при включённой настройке, далее — те,
 * о ком давно не молились или молились меньше всего.
 * При наличии обоих списков (живые и усопшие) и limit >= 2 сохраняет мягкий баланс.
 */
export function selectCommemorationsForSession(
  cards: CommemorationCard[],
  settings: CommemorationRotationSettings,
  limitOverride?: number,
): CommemorationCard[] {
  const limit = Math.max(0, limitOverride ?? settings.cardsPerSession);
  if (limit === 0 || cards.length === 0) {
    return [];
  }

  const enabled = new Set(settings.enabledCategories);
  const eligible = cards.filter(
    (card) => !card.isArchived && enabled.has(card.category),
  );

  const sorted = [...eligible].sort((a, b) =>
    compareCommemorationPriority(a, b, settings.includePinnedFirst),
  );

  const selected = sorted.slice(0, limit);
  if (limit < 2 || sorted.length <= limit) {
    return selected;
  }

  const hasLivingEligible = sorted.some((c) => c.category !== 'departed');
  const hasDepartedEligible = sorted.some((c) => c.category === 'departed');

  if (hasLivingEligible && hasDepartedEligible) {
    const hasDepartedSelected = selected.some((c) => c.category === 'departed');
    const hasLivingSelected = selected.some((c) => c.category !== 'departed');

    if (!hasDepartedSelected) {
      const topDeparted = sorted.find((c) => c.category === 'departed');
      if (topDeparted) {
        const replaceIdx = [...selected]
          .map((c, idx) => ({ c, idx }))
          .reverse()
          .find(({ c }) => !c.pinned)?.idx;
        selected[replaceIdx ?? selected.length - 1] = topDeparted;
      }
    } else if (!hasLivingSelected) {
      const topLiving = sorted.find((c) => c.category !== 'departed');
      if (topLiving) {
        const replaceIdx = [...selected]
          .map((c, idx) => ({ c, idx }))
          .reverse()
          .find(({ c }) => !c.pinned)?.idx;
        selected[replaceIdx ?? selected.length - 1] = topLiving;
      }
    }
  }

  return selected;
}
