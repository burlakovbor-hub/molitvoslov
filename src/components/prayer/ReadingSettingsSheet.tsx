import type {
  FontSizePreference,
  ReadingStyle,
  ThemePreference,
} from '../../types';
import { useAppStore } from '../../store';
import { BottomSheet, CheckIcon, SegmentedControl } from '../ui';

interface ReadingSettingsSheetProps {
  open: boolean;
  onClose: () => void;
}

const THEME_OPTIONS: {
  id: ThemePreference;
  label: string;
  bg: string;
  ink: string;
  isAuto?: boolean;
}[] = [
  { id: 'auto', label: 'Авто', bg: '#F7F0E1', ink: '#262019', isAuto: true },
  { id: 'warm_light', label: 'Папирус', bg: '#F7F0E1', ink: '#262019' },
  { id: 'sepia', label: 'Пергамент', bg: '#EFE5D1', ink: '#2A221A' },
  { id: 'night', label: 'Камень', bg: '#171512', ink: '#E7DFD2' },
];

const FONT_SIZE_OPTIONS: { value: FontSizePreference; label: string }[] = [
  { value: 'sm', label: 'Мелкий' },
  { value: 'md', label: 'Обычный' },
  { value: 'lg', label: 'Крупный' },
  { value: 'xl', label: 'Крупнее' },
  { value: 'xxl', label: 'Очень крупный' },
];

const READING_STYLE_OPTIONS: { value: ReadingStyle; label: string }[] = [
  { value: 'by_rule', label: 'По правилу' },
  { value: 'by_timer', label: 'По таймеру' },
];

const TIMER_PRESETS = [5, 10, 15, 20, 30];

export function ReadingSettingsSheet({
  open,
  onClose,
}: ReadingSettingsSheetProps) {
  const { state, dispatch } = useAppStore();
  const { preferences } = state;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Настройки чтения"
      subtitle="Применяются сразу, без потери места в молитве"
    >
      <div className="space-y-5">
        <section className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Размер шрифта
          </p>
          <div
            role="radiogroup"
            aria-label="Размер шрифта"
            className="flex flex-wrap gap-1.5"
          >
            {FONT_SIZE_OPTIONS.map((option) => {
              const active = preferences.fontSize === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() =>
                    dispatch({
                      type: 'UPDATE_PREFERENCES',
                      patch: { fontSize: option.value },
                    })
                  }
                  className={[
                    'rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--text-primary)] ring-1 ring-[var(--accent-ochre)]'
                      : 'border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  ].join(' ')}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Тема экрана
          </p>
          <div className="grid grid-cols-2 gap-2">
            {THEME_OPTIONS.map((theme) => {
              const active = preferences.theme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: 'UPDATE_PREFERENCES',
                      patch: { theme: theme.id },
                    })
                  }
                  className={[
                    'flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer',
                    active
                      ? 'border-[var(--accent-ochre)] ring-1 ring-[var(--accent-ochre)]'
                      : 'border-[var(--border-soft)]',
                  ].join(' ')}
                  style={
                    theme.isAuto
                      ? {
                          background:
                            'linear-gradient(110deg, #F7F0E1 52%, #171512 52%)',
                          color: '#262019',
                        }
                      : { backgroundColor: theme.bg, color: theme.ink }
                  }
                >
                  <span
                    className={
                      theme.isAuto
                        ? 'rounded-md bg-[#F7F0E1]/90 px-1.5 py-0.5 text-[#262019]'
                        : ''
                    }
                  >
                    {theme.label}
                  </span>
                  {active && (
                    <CheckIcon
                      className={[
                        'h-3.5 w-3.5',
                        theme.isAuto ? 'text-[#E7DFD2]' : '',
                      ].join(' ')}
                    />
                  )}
                </button>
              );
            })}
          </div>
          {preferences.theme === 'auto' && (
            <p className="text-xs text-[var(--text-muted)]">
              Днём (07:00–20:00) — «Древний папирус», ночью (20:00–07:00) — «Камень при лампаде».
            </p>
          )}
        </section>

        <section className="space-y-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3.5">
          <label className="flex items-center justify-between gap-3 text-xs font-medium text-[var(--text-primary)] cursor-pointer">
            <span>Строки «по дыханию»</span>
            <input
              type="checkbox"
              checked={preferences.showBreathFormatting}
              onChange={(e) =>
                dispatch({
                  type: 'UPDATE_PREFERENCES',
                  patch: { showBreathFormatting: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[var(--accent-ochre)]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 text-xs font-medium text-[var(--text-primary)] cursor-pointer">
            <span>Пастырские ремарки</span>
            <input
              type="checkbox"
              checked={preferences.showPastoralRemarks}
              onChange={(e) =>
                dispatch({
                  type: 'UPDATE_PREFERENCES',
                  patch: { showPastoralRemarks: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[var(--accent-ochre)]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 text-xs font-medium text-[var(--text-primary)] cursor-pointer">
            <span>Мягкий звон в конце тишины</span>
            <input
              type="checkbox"
              checked={preferences.silenceBellEnabled}
              onChange={(e) =>
                dispatch({
                  type: 'UPDATE_PREFERENCES',
                  patch: { silenceBellEnabled: e.target.checked },
                })
              }
              className="h-4 w-4 accent-[var(--accent-ochre)]"
            />
          </label>
        </section>

        <section className="space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Способ чтения
          </p>
          <SegmentedControl
            ariaLabel="Способ чтения"
            size="sm"
            options={READING_STYLE_OPTIONS}
            value={preferences.readingStyle}
            onChange={(style) => dispatch({ type: 'SET_READING_STYLE', style })}
          />

          {preferences.readingStyle === 'by_timer' && (
            <div className="space-y-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3">
              <div className="flex flex-wrap gap-1.5">
                {TIMER_PRESETS.map((minutes) => {
                  const active = preferences.timerConfig.targetMinutes === minutes;
                  return (
                    <button
                      key={minutes}
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'UPDATE_TIMER_CONFIG',
                          patch: { targetMinutes: minutes },
                        })
                      }
                      className={[
                        'rounded-xl border px-2.5 py-1 text-xs font-medium cursor-pointer',
                        active
                          ? 'border-[var(--accent-ochre)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                          : 'border-[var(--border-soft)] text-[var(--text-secondary)]',
                      ].join(' ')}
                    >
                      {minutes} мин
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center justify-between gap-3 text-xs text-[var(--text-primary)] cursor-pointer">
                <span>Показывать оставшиеся минуты</span>
                <input
                  type="checkbox"
                  checked={preferences.timerConfig.showRemainingTime}
                  onChange={(e) =>
                    dispatch({
                      type: 'UPDATE_TIMER_CONFIG',
                      patch: { showRemainingTime: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[var(--accent-ochre)]"
                />
              </label>
            </div>
          )}
        </section>
      </div>
    </BottomSheet>
  );
}
