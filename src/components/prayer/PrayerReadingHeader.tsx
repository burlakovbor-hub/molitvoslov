import type { Language } from '../../types';
import {
  ChevronLeftIcon,
  LayersIcon,
  ScrollTextIcon,
  TypeIcon,
} from '../ui';

export type PrayerViewMode = 'steps' | 'scroll';

interface PrayerReadingHeaderProps {
  title: string;
  language: Language;
  viewMode: PrayerViewMode;
  stepIndex: number;
  totalSteps: number;
  currentStepLabel: string;
  onBack: () => void;
  onToggleLanguage: () => void;
  onChangeViewMode: (mode: PrayerViewMode) => void;
  onOpenSettings: () => void;
}

export function PrayerReadingHeader({
  title,
  language,
  viewMode,
  stepIndex,
  totalSteps,
  currentStepLabel,
  onBack,
  onToggleLanguage,
  onChangeViewMode,
  onOpenSettings,
}: PrayerReadingHeaderProps) {
  const progressPercent =
    totalSteps > 0 ? Math.round(((stepIndex + 1) / totalSteps) * 100) : 100;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-soft)] bg-[var(--bg-canvas)]/94 backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          <span>Назад</span>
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
              <span className="hidden xs:inline">По шагам</span>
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
              <span className="hidden xs:inline">Лентой</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Переключить язык: Рус / ЦСЯ"
            className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-2.5 text-[11px] font-medium cursor-pointer"
          >
            <span
              className={
                language === 'ru'
                  ? 'font-semibold text-[var(--accent-ochre)]'
                  : 'text-[var(--text-muted)]'
              }
            >
              Рус
            </span>
            <span className="text-[var(--border-strong)]">/</span>
            <span
              className={
                language === 'csl'
                  ? 'font-semibold text-[var(--accent-ochre)]'
                  : 'text-[var(--text-muted)]'
              }
            >
              ЦСЯ
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Настройки чтения"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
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
