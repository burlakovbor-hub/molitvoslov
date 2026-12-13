import type {
  CommemorationCard,
  CommemorationRotationSettings,
} from '../types';

/**
 * Выбирает 3–5 карточек для блока ходатайства (мягкая справедливая ротация):
 * закреплённые (pinned) идут первыми при включённой настройке, далее — те,
 * о ком давно не молились или молились меньше всего.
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

  const sorted = [...eligible].sort((a, b) => {
    if (settings.includePinnedFirst) {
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
  });

  return sorted.slice(0, limit);
}
