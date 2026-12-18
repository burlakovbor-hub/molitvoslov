import {
  HomeIcon,
  LayersIcon,
  ScrollTextIcon,
  TypeIcon,
} from '../ui';
import { PrayerDndButton } from './PrayerDndButton';

export type PrayerViewMode = 'steps' | 'scroll';

interface PrayerReadingHeaderProps {
  title: string;
  viewMode: PrayerViewMode;
  stepIndex: number;
  totalSteps: number;
  currentStepLabel: string;
  onBack: () => void;
  onChangeViewMode: (mode: PrayerViewMode) => void;
  onOpenSettings: () => void;
}

export function PrayerReadingHeader({
  title,
  viewMode,
  stepIndex,
  totalSteps,
  currentStepLabel,
  onBack,
  onChangeViewMode,
  onOpenSettings,
}: PrayerReadingHeaderProps) {
  const progressPercent =
    totalSteps > 0 ? Math.round(((stepIndex + 1) / totalSteps) * 100) : 100;

  return (
    <header className="sticky top-0 z-30 pt-safe border-b border-[var(--border-soft)] bg-[var(--bg-canvas)]/94 backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Выйти в главное меню"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
        >
          <HomeIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
          <span>Меню</span>
        </button>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Вид чтения"
            className="flex rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeViewMode('steps')}
              aria-pressed={viewMode === 'steps'}
              title="По шагам"
              className={[
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                viewMode === 'steps'
                  ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
              ].join(' ')}
            >
              <LayersIcon className="h-3.5 w-3.5" />
              <span>По шагам</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('scroll')}
              aria-pressed={viewMode === 'scroll'}
              title="Лентой"
              className={[
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                viewMode === 'scroll'
                  ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
              ].join(' ')}
            >
              <ScrollTextIcon className="h-3.5 w-3.5" />
              <span>Лентой</span>
            </button>
          </div>

          <PrayerDndButton />

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Настройки чтения"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <TypeIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="px-4 pb-2">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
          <span className="truncate">{title}</span>
          {viewMode === 'steps' ? (
            <span className="shrink-0">
              {currentStepLabel} · {stepIndex + 1}/{totalSteps}
            </span>
          ) : (
            <span className="shrink-0">Весь чин лентой</span>
          )}
        </div>
        {viewMode === 'steps' && (
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-ochre)]/75 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>
    </header>
  );
}
