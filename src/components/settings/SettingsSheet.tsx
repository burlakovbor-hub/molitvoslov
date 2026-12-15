import { useRef, useState, type ChangeEvent } from 'react';
import type {
  FontSizePreference,
  LiturgicalSeason,
  ReadingStyle,
  SilenceDurationSec,
  ThemePreference,
} from '../../types';
import {
  downloadAppBackup,
  parseAppBackup,
  useAppStore,
} from '../../store';
import { countEnabledReminderSlots } from '../../utils/reminders';
import { useOfflineReadyStatus } from '../../utils/pwaStatus';
import {
  Badge,
  BellIcon,
  BottomSheet,
  Button,
  CheckIcon,
  FeatherIcon,
  HelpCircleIcon,
  SegmentedControl,
  SparklesIcon,
} from '../ui';

interface SettingsSheetProps {
  open: boolean;
  onClose: () => void;
  onOpenReminders: () => void;
  onOpenGuide: () => void;
  onOpenSchool: () => void;
  onOpenTimerMode: () => void;
  onReplayOnboarding: () => void;
}

const THEME_OPTIONS: {
  id: ThemePreference;
  label: string;
  previewBg: string;
  previewInk: string;
  previewBorder: string;
}[] = [
  {
    id: 'warm_light',
    label: 'Древний папирус',
    previewBg: '#F7F0E1',
    previewInk: '#262019',
    previewBorder: '#D8CEBC',
  },
  {
    id: 'sepia',
    label: 'Старый пергамент',
    previewBg: '#EFE5D1',
    previewInk: '#2A221A',
    previewBorder: '#CFC1A7',
  },
  {
    id: 'night',
    label: 'Камень при лампаде',
    previewBg: '#171512',
    previewInk: '#E7DFD2',
    previewBorder: '#353029',
  },
];

const FONT_SIZE_OPTIONS: { value: FontSizePreference; label: string }[] = [
  { value: 'sm', label: 'Мелкий' },
  { value: 'md', label: 'Обычный' },
  { value: 'lg', label: 'Крупный' },
  { value: 'xl', label: 'Крупнее' },
];

const READING_STYLE_OPTIONS: { value: ReadingStyle; label: string }[] = [
  { value: 'by_rule', label: 'По правилу' },
  { value: 'by_timer', label: 'По таймеру' },
];

const SILENCE_OPTIONS: { value: `${SilenceDurationSec}`; label: string }[] = [
  { value: '0', label: 'Выкл' },
  { value: '30', label: '30 с' },
  { value: '60', label: '1 м' },
  { value: '120', label: '2 м' },
];

const TIMER_MINUTE_PRESETS = [5, 10, 15, 20, 30];

const LITURGICAL_OPTIONS: { value: LiturgicalSeason | 'auto'; label: string }[] = [
  { value: 'auto', label: 'Авто по календарю' },
  { value: 'ordinary', label: 'Обычный день' },
  { value: 'sunday', label: 'Воскресный день' },
  { value: 'fast', label: 'Постный день' },
  { value: 'great_lent', label: 'Великий пост' },
  { value: 'bright_week', label: 'Светлая седмица' },
  { value: 'feast', label: 'Праздничный день' },
];

export function SettingsSheet({
  open,
  onClose,
  onOpenReminders,
  onOpenGuide,
  onOpenSchool,
  onOpenTimerMode,
  onReplayOnboarding,
}: SettingsSheetProps) {
  const { state, dispatch } = useAppStore();
  const { preferences } = state;
  const enabledRemindersCount = countEnabledReminderSlots(preferences.reminders);
  const { isOfflineReady, isOnline } = useOfflineReadyStatus();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupFeedback, setBackupFeedback] = useState<{
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);

  const handleExportBackup = () => {
    const filename = downloadAppBackup(state);
    if (filename) {
      setBackupFeedback({
        tone: 'ok',
        text: `Копия сохранена: ${filename}`,
      });
    } else {
      setBackupFeedback({
        tone: 'error',
        text: 'Не удалось сформировать файл резервной копии.',
      });
    }
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const raw = await file.text();
      const parsed = parseAppBackup(raw);
      if (!parsed.ok) {
        setBackupFeedback({ tone: 'error', text: parsed.error });
        return;
      }
      dispatch({ type: 'RESTORE_APP_STATE', state: parsed.state });
      setBackupFeedback({
        tone: 'ok',
        text: `Данные восстановлены (имён в помяннике: ${parsed.summary.commemorationsCount}).`,
      });
    } catch {
      setBackupFeedback({
        tone: 'error',
        text: 'Не удалось прочитать выбранный файл.',
      });
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Настройки и Школа молитвы"
      subtitle="Все изменения сохраняются локально на устройстве"
    >
      <div className="space-y-6">
        <section className="space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Тема оформления
          </p>
          <div className="grid grid-cols-3 gap-2">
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
                    'flex flex-col items-start gap-2 rounded-2xl border p-2.5 text-left transition-all cursor-pointer',
                    active
                      ? 'border-[var(--accent-ochre)] ring-1 ring-[var(--accent-ochre)]'
                      : 'border-[var(--border-soft)] hover:border-[var(--border-strong)]',
                  ].join(' ')}
                >
                  <div
                    className="flex h-8 w-full items-center justify-between rounded-lg border px-2"
                    style={{
                      backgroundColor: theme.previewBg,
                      color: theme.previewInk,
                      borderColor: theme.previewBorder,
                    }}
                  >
                    <span className="font-serif text-xs font-medium">Аа</span>
                    {active && <CheckIcon className="h-3.5 w-3.5" />}
                  </div>
                  <span className="text-[11px] font-medium leading-tight text-[var(--text-primary)]">
                    {theme.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Размер шрифта
          </p>
          <SegmentedControl
            ariaLabel="Размер шрифта"
            size="sm"
            options={FONT_SIZE_OPTIONS}
            value={preferences.fontSize}
            onChange={(fontSize) =>
              dispatch({ type: 'UPDATE_PREFERENCES', patch: { fontSize } })
            }
          />
        </section>

        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Способ молитвы
            </p>
            <span className="text-[11px] text-[var(--text-muted)]">
              метод свт. Феофана
            </span>
          </div>
          <SegmentedControl
            ariaLabel="Способ молитвы"
            options={READING_STYLE_OPTIONS}
            value={preferences.readingStyle}
            onChange={(style) =>
              dispatch({ type: 'SET_READING_STYLE', style })
            }
          />

          {preferences.readingStyle === 'by_timer' && (
            <div className="space-y-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3.5">
              <div>
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  Время молитвы по таймеру
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  Читаешь неспешно, пока длится выбранное время, не гонясь за объёмом.
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {TIMER_MINUTE_PRESETS.map((minutes) => {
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
                          'rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                          active
                            ? 'border-[var(--accent-ochre)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                            : 'border-[var(--border-soft)] bg-transparent text-[var(--text-secondary)]',
                        ].join(' ')}
                      >
                        {minutes} мин
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 text-xs text-[var(--text-primary)] cursor-pointer">
                <span>Показывать оставшееся время</span>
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

              <Button
                variant="ochre"
                size="sm"
                fullWidth
                onClick={() => {
                  onClose();
                  onOpenTimerMode();
                }}
              >
                Открыть режим «По таймеру»
              </Button>
            </div>
          )}
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Тишина на входе
            </p>
            <SegmentedControl
              ariaLabel="Тишина на входе"
              size="sm"
              options={SILENCE_OPTIONS}
              value={`${preferences.openingSilenceSec}`}
              onChange={(val) =>
                dispatch({
                  type: 'UPDATE_PREFERENCES',
                  patch: { openingSilenceSec: Number(val) as SilenceDurationSec },
                })
              }
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Тишина в конце
            </p>
            <SegmentedControl
              ariaLabel="Тишина в конце"
              size="sm"
              options={SILENCE_OPTIONS}
              value={`${preferences.closingSilenceSec}`}
              onChange={(val) =>
                dispatch({
                  type: 'UPDATE_PREFERENCES',
                  patch: { closingSilenceSec: Number(val) as SilenceDurationSec },
                })
              }
            />
          </div>
        </section>

        <section className="space-y-2">
          <label
            htmlFor="liturgical-context-select"
            className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
          >
            Церковный ритм дня
          </label>
          <select
            id="liturgical-context-select"
            value={preferences.liturgicalContextOverride}
            onChange={(e) =>
              dispatch({
                type: 'UPDATE_PREFERENCES',
                patch: {
                  liturgicalContextOverride: e.target.value as
                    | LiturgicalSeason
                    | 'auto',
                },
              })
            }
            className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-ochre)]"
          >
            {LITURGICAL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </section>

        <section className="space-y-2 border-t border-[var(--border-soft)] pt-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Напоминания и Школа молитвы
          </p>
          <div className="flex flex-col gap-2">
            <Button
              variant="secondary"
              fullWidth
              className="justify-between"
              onClick={() => {
                onClose();
                onOpenReminders();
              }}
            >
              <span className="inline-flex items-center gap-2">
                <BellIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
                <span>Напоминания-якоря</span>
              </span>
              <Badge tone={preferences.reminders.enabled ? 'ochre' : 'neutral'}>
                {preferences.reminders.enabled
                  ? `Вкл · ${enabledRemindersCount}`
                  : 'Выкл'}
              </Badge>
            </Button>
            <Button
              variant="secondary"
              fullWidth
              className="justify-start"
              onClick={() => {
                onClose();
                onOpenSchool();
              }}
            >
              <FeatherIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
              Школа молитвы (памятки)
            </Button>
            <Button
              variant="secondary"
              fullWidth
              className="justify-start"
              onClick={() => {
                onClose();
                onOpenGuide();
              }}
            >
              <HelpCircleIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
              Как пользоваться и как выбирать ритм
            </Button>
            <Button
              variant="ghost"
              fullWidth
              className="justify-start"
              onClick={() => {
                onClose();
                onReplayOnboarding();
              }}
            >
              <SparklesIcon className="h-4 w-4 text-[var(--accent-slate)]" />
              Пройти знакомство заново
            </Button>
          </div>
        </section>

        <section className="space-y-3 border-t border-[var(--border-soft)] pt-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Офлайн и сохранность данных
            </p>
            <Badge tone={isOfflineReady ? 'ochre' : 'neutral'}>
              {isOfflineReady
                ? 'Готово к работе без интернета'
                : isOnline
                  ? 'Работает в режиме онлайн'
                  : 'Нет сети'}
            </Badge>
          </div>

          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Помянник, черновик к исповеди и настройки хранятся только на
            вашем устройстве. Сохраните копию перед сменой телефона или очисткой
            браузера.
          </p>

          <div className="grid gap-2 sm:grid-cols-2">
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={handleExportBackup}
            >
              Сохранить резервную копию (JSON)
            </Button>
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => fileInputRef.current?.click()}
            >
              Восстановить из копии
            </Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          {backupFeedback && (
            <p
              className={[
                'text-xs leading-relaxed',
                backupFeedback.tone === 'error'
                  ? 'text-[var(--accent-crisis)]'
                  : 'text-[var(--accent-ochre)]',
              ].join(' ')}
            >
              {backupFeedback.text}
            </p>
          )}
        </section>
      </div>
    </BottomSheet>
  );
}
