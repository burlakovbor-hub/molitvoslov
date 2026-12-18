import type { PrayerMode } from '../../types';
import { PRAYER_MODE_META, useAppStore } from '../../store';
import { Badge, BottomSheet, Card, CheckIcon } from '../ui';

interface ModeSelectorSheetProps {
  open: boolean;
  onClose: () => void;
  onSelectMode?: (mode: PrayerMode) => void;
}

const REGULAR_MODES: PrayerMode[] = ['first_steps', 'living_rhythm', 'deep_rhythm'];
const SPECIAL_MODES: PrayerMode[] = ['hard_times', 'no_strength'];

export function ModeSelectorSheet({
  open,
  onClose,
  onSelectMode,
}: ModeSelectorSheetProps) {
  const { state, dispatch } = useAppStore();
  const currentMode = state.preferences.prayerMode;

  const handleChoose = (mode: PrayerMode) => {
    dispatch({
      type: 'SET_PRAYER_MODE',
      mode,
      syncSilenceDefaults: true,
    });
    onSelectMode?.(mode);
    onClose();
  };

  const renderModeCard = (mode: PrayerMode, isSpecial: boolean) => {
    const meta = PRAYER_MODE_META[mode];
    const active = currentMode === mode;

    return (
      <button
        key={mode}
        type="button"
        onClick={() => handleChoose(mode)}
        className={[
          'w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer',
          active
            ? isSpecial
              ? 'border-[var(--accent-crisis)] bg-[var(--accent-crisis-soft)]'
              : 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)]'
            : 'border-[var(--border-soft)] bg-[var(--bg-card)] hover:border-[var(--border-strong)]',
        ].join(' ')}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-serif text-base font-semibold text-[var(--text-primary)]">
                {meta.label}
              </span>
              <Badge tone={isSpecial ? 'crisis' : 'neutral'}>
                {meta.durationMinutes.min}–{meta.durationMinutes.max} мин
              </Badge>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {meta.whenToChoose}
            </p>
          </div>
          {active && (
            <span
              className={[
                'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white',
                isSpecial ? 'bg-[var(--accent-crisis)]' : 'bg-[var(--accent-ochre)]',
              ].join(' ')}
            >
              <CheckIcon className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </button>
    );
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Выбор меры и ритма"
      subtitle="Выбирайте по сегодняшним силам и состоянию"
    >
      <div className="space-y-5">
        <Card tone="subtle" padding="sm">
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Менять меру в любой день — нормально и трезво. Это не экзамен: сегодня
            достаточно того ритма, в котором сердце остаётся живым.
          </p>
        </Card>

        <section className="space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Обычные ритмы
          </p>
          <div className="space-y-2.5">
            {REGULAR_MODES.map((mode) => renderModeCard(mode, false))}
          </div>
        </section>

        <section className="space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Особые состояния
          </p>
          <div className="space-y-2.5">
            {SPECIAL_MODES.map((mode) => renderModeCard(mode, true))}
          </div>
        </section>
      </div>
    </BottomSheet>
  );
}
