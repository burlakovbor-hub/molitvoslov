import { useMemo } from 'react';
import {
  COMMEMORATION_CATEGORY_LABELS,
  PRAYER_MODE_META,
  useAppStore,
} from '../../../store';
import type { PrayerMode } from '../../../types';
import { Badge, Button, Card, CheckIcon, UsersIcon } from '../../ui';

interface IntercessionStepProps {
  mode: PrayerMode;
  markedPrayed: boolean;
  onMarkPrayed: (ids: string[]) => void;
}

export function IntercessionStep({
  mode,
  markedPrayed,
  onMarkPrayed,
}: IntercessionStepProps) {
  const { state, getSessionCommemorations } = useAppStore();
  const modeMeta = PRAYER_MODE_META[mode];

  const limit = Math.min(
    modeMeta.intercessionCardRange.max,
    Math.max(
      modeMeta.intercessionCardRange.min,
      state.commemorationSettings.cardsPerSession,
    ),
  );

  // Фиксируем подборку на время текущей сессии, чтобы после отметки
  // «Помолился(ась)» карточки не пересортировались прямо перед глазами.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sessionCards = useMemo(() => getSessionCommemorations(limit), [limit]);

  return (
    <Card tone="default" padding="lg">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
            <UsersIcon className="h-4 w-4" />
            <span>Ходатайство о людях</span>
          </div>
          {sessionCards.length > 0 && (
            <Badge tone="neutral">{sessionCards.length} имён на сегодня</Badge>
          )}
        </div>

        {sessionCards.length === 0 ? (
          <div className="space-y-2 rounded-2xl bg-[var(--bg-subtle)] p-4">
            <p className="font-serif text-sm font-medium text-[var(--text-primary)]">
              Помянник пока пуст
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Вспомни прямо сейчас в сердце двух-трёх дорогих людей — тех, кому
              сегодня нужна поддержка. Позже их можно добавить в разделе
              «Помянник» — список сам будет показывать по 3–5 имён за молитву.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Подержи перед Богом этих людей — без спешки, называя их имена с
              теплом.
            </p>

            <div className="space-y-2">
              {sessionCards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/65 px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-base font-semibold text-[var(--text-primary)]">
                      {card.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {card.pinned && <Badge tone="ochre">Закреплено</Badge>}
                      <Badge tone="neutral">
                        {COMMEMORATION_CATEGORY_LABELS[card.category]}
                      </Badge>
                    </div>
                  </div>
                  {card.note && (
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {card.note}
                    </p>
                  )}
                </div>
              ))}
            </div>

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
                  onClick={() => onMarkPrayed(sessionCards.map((c) => c.id))}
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
