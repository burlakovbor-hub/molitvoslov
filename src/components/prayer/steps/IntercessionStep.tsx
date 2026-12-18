import { useMemo } from 'react';
import {
  COMMEMORATION_CATEGORY_LABELS,
  partitionCommemorations,
  PRAYER_MODE_META,
  selectAllActiveCommemorations,
  useAppStore,
} from '../../../store';
import type { CommemorationCard, CommemorationMode, PrayerMode } from '../../../types';
import {
  Badge,
  Button,
  Card,
  CheckIcon,
  RubricLabel,
  SegmentedControl,
  StoneDivider,
  UsersIcon,
} from '../../ui';

interface IntercessionStepProps {
  mode: PrayerMode;
  markedPrayed: boolean;
  onMarkPrayed: (ids: string[]) => void;
}

const MODE_TOGGLE_OPTIONS: { value: CommemorationMode; label: string }[] = [
  { value: 'focused', label: 'Несколько сегодня' },
  { value: 'all', label: 'Весь список' },
];

export function IntercessionStep({
  mode,
  markedPrayed,
  onMarkPrayed,
}: IntercessionStepProps) {
  const { state, dispatch, getSessionCommemorations } = useAppStore();
  const modeMeta = PRAYER_MODE_META[mode];
  const commemorationMode = state.commemorationSettings.commemorationMode;

  const limit = Math.min(
    modeMeta.intercessionCardRange.max,
    Math.max(
      modeMeta.intercessionCardRange.min,
      state.commemorationSettings.cardsPerSession,
    ),
  );

  // Фиксируем подборку «Несколько сегодня» на время сессии, чтобы после отметки
  // «Помолился(ась)» карточки не пересортировались прямо перед глазами.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const focusedCards = useMemo(() => getSessionCommemorations(limit), [limit]);

  const allActiveCards = useMemo(
    () =>
      selectAllActiveCommemorations(
        state.commemorations,
        state.commemorationSettings,
      ),
    [state.commemorations, state.commemorationSettings],
  );

  const displayedCards =
    commemorationMode === 'all' ? allActiveCards : focusedCards;

  const { living, departed } = useMemo(
    () => partitionCommemorations(displayedCards),
    [displayedCards],
  );

  const renderFocusedCard = (card: CommemorationCard) => (
    <div
      key={card.id}
      className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]/75 px-3.5 py-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-serif text-base font-semibold text-[var(--text-primary)]">
          {card.name}
        </span>
        <div className="flex items-center gap-1.5">
          {card.pinned && <Badge tone="ochre">Закреплено</Badge>}
          {card.category !== 'departed' && (
            <Badge tone="neutral">
              {COMMEMORATION_CATEGORY_LABELS[card.category]}
            </Badge>
          )}
        </div>
      </div>
      {card.note && (
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
          {card.note}
        </p>
      )}
    </div>
  );

  const renderCompactRow = (card: CommemorationCard) => (
    <li
      key={card.id}
      className="flex items-baseline justify-between gap-2 border-b border-[var(--border-soft)]/70 py-1.5 last:border-b-0"
    >
      <div className="min-w-0">
        <span className="font-serif text-[15px] font-medium text-[var(--text-primary)]">
          {card.name}
        </span>
        {card.note && (
          <span className="ml-1.5 text-xs text-[var(--text-secondary)]">
            — {card.note}
          </span>
        )}
      </div>
      {card.category !== 'departed' && (
        <span className="shrink-0 text-[10px] text-[var(--text-muted)]">
          {COMMEMORATION_CATEGORY_LABELS[card.category]}
        </span>
      )}
    </li>
  );

  return (
    <Card tone="default" variant="stone" padding="lg">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UsersIcon className="h-4 w-4 text-[var(--accent-slate)]" />
            <RubricLabel>Помянник</RubricLabel>
          </div>
          {displayedCards.length > 0 && (
            <Badge tone="slate">
              {commemorationMode === 'all'
                ? `Всего: ${displayedCards.length}`
                : `${displayedCards.length} на сегодня`}
            </Badge>
          )}
        </div>

        {/* 1-тап переключатель режима прямо во время молитвы */}
        {allActiveCards.length > 0 && (
          <SegmentedControl
            ariaLabel="Режим поминания в этой молитве"
            size="sm"
            options={MODE_TOGGLE_OPTIONS}
            value={commemorationMode}
            onChange={(nextMode) =>
              dispatch({
                type: 'UPDATE_COMMEMORATION_SETTINGS',
                patch: { commemorationMode: nextMode },
              })
            }
          />
        )}

        {displayedCards.length === 0 ? (
          <div className="space-y-2 rounded-2xl bg-[var(--bg-subtle)] p-4">
            <p className="font-serif text-sm font-medium text-[var(--text-primary)]">
              Помянник пока пуст
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Вспомните прямо сейчас в сердце дорогих людей — живых и усопших.
              Позже их можно добавить в разделе «Помянник».
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {commemorationMode === 'all'
                ? 'Прочтите список не спеша, с тихим поминанием каждого имени перед Богом.'
                : 'Подержите перед Богом этих людей — без спешки, называя их имена с теплом.'}
            </p>

            {commemorationMode === 'focused' ? (
              <div className="space-y-4">
                {living.length > 0 && (
                  <div className="space-y-2">
                    <RubricLabel>О здравии</RubricLabel>
                    <div className="space-y-2">
                      {living.map(renderFocusedCard)}
                    </div>
                  </div>
                )}

                {living.length > 0 && departed.length > 0 && (
                  <StoneDivider variant="line" className="py-0.5" />
                )}

                {departed.length > 0 && (
                  <div className="space-y-2">
                    <RubricLabel>О упокоении</RubricLabel>
                    <div className="space-y-2">
                      {departed.map(renderFocusedCard)}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {living.length > 0 && (
                  <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]/75 px-3.5 py-3">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <RubricLabel>О здравии</RubricLabel>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {living.length}
                      </span>
                    </div>
                    <ul className="m-0 list-none p-0">
                      {living.map(renderCompactRow)}
                    </ul>
                  </div>
                )}

                {living.length > 0 && departed.length > 0 && (
                  <StoneDivider variant="line" className="py-0.5" />
                )}

                {departed.length > 0 && (
                  <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--accent-slate-soft)]/45 px-3.5 py-3">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <RubricLabel>О упокоении</RubricLabel>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {departed.length}
                      </span>
                    </div>
                    <ul className="m-0 list-none p-0">
                      {departed.map(renderCompactRow)}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="pt-1">
              {markedPrayed ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-ochre)]">
                  <CheckIcon className="h-4 w-4" />
                  Помянуто в этой молитве
                </span>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onMarkPrayed(displayedCards.map((c) => c.id))}
                >
                  Помолился(ась)
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
