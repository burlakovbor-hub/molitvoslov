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
  applyPwaUpdate,
  checkForPwaUpdates,
  usePwaUpdates,
} from '../../services/pwaUpdates';
import {
  checkAndroidDndAccess,
  isAndroidDndSupported,
  openAndroidDndSettings,
} from '../../services/prayerDnd';
import { unlockSilenceAudio } from '../../utils/silenceSignal';
import { APP_META } from '../../config/appMeta';
import {
  Badge,
  BellIcon,
  BellOffIcon,
  BottomSheet,
  Button,
  CheckIcon,
  FeatherIcon,
  HeartIcon,
  HelpCircleIcon,
  RefreshCwIcon,
  RubricLabel,
  SegmentedControl,
  SparklesIcon,
  StoneDivider,
  VolumeIcon,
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
  isAuto?: boolean;
}[] = [
  {
    id: 'auto',
    label: 'Авто (по времени суток)',
    previewBg: '#F7F0E1',
    previewInk: '#262019',
    previewBorder: '#A67C46',
    isAuto: true,
  },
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
  { value: 'xxl', label: 'Очень крупный' },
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
  const { needRefresh, isUpdating } = usePwaUpdates();
  const androidDnd = isAndroidDndSupported();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupFeedback, setBackupFeedback] = useState<{
    tone: 'ok' | 'error';
    text: string;
  } | null>(null);
  const [updateCheckStatus, setUpdateCheckStatus] = useState<string | null>(null);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [dndHint, setDndHint] = useState<string | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [showSupportNotice, setShowSupportNotice] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  const handleCheckUpdates = async () => {
    setIsCheckingUpdate(true);
    setUpdateCheckStatus(null);
    const result = await checkForPwaUpdates();
    setIsCheckingUpdate(false);

    switch (result) {
      case 'update_available':
        setUpdateCheckStatus('Найдена новая версия — нажмите «Обновить сейчас».');
        break;
      case 'up_to_date':
        setUpdateCheckStatus('У вас установлена актуальная версия Молитвенника.');
        break;
      case 'offline':
        setUpdateCheckStatus('Нет подключения к интернету. Проверьте позже.');
        break;
      case 'native':
        setUpdateCheckStatus(
          'Обновления Android-приложения приходят через магазин приложений (RuStore / APK).',
        );
        break;
      default:
        setUpdateCheckStatus('Автообновление веб-приложения недоступно в этом браузере.');
        break;
    }
  };

  const handleToggleDndSetting = async (next: boolean) => {
    setDndHint(null);
    if (!next) {
      dispatch({ type: 'UPDATE_PREFERENCES', patch: { dndDuringPrayer: false } });
      return;
    }
    if (androidDnd) {
      const granted = await checkAndroidDndAccess();
      dispatch({ type: 'UPDATE_PREFERENCES', patch: { dndDuringPrayer: true } });
      if (!granted) {
        setDndHint(
          'Чтобы Android приглушал чужие уведомления во время молитвы, выдайте доступ к «Не беспокоить».',
        );
      }
      return;
    }
    dispatch({ type: 'UPDATE_PREFERENCES', patch: { dndDuringPrayer: true } });
    setDndHint(
      'Внутренние звуки Молитвенника будут приглушены. На iPhone/в браузере системный режим «Не беспокоить» включается через верхнюю шторку телефона.',
    );
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(APP_META.developerEmail);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      // Резервное копирование через временный input для старых WebView
      const input = document.createElement('input');
      input.value = APP_META.developerEmail;
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand('copy');
        setEmailCopied(true);
        window.setTimeout(() => setEmailCopied(false), 2000);
      } finally {
        document.body.removeChild(input);
      }
    }
  };

  const handleSupportClick = () => {
    const url = APP_META.supportUrl.trim();
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      setShowSupportNotice((prev) => !prev);
    }
  };

  const feedbackMailto = `mailto:${APP_META.developerEmail}?subject=${encodeURIComponent(
    `Молитвенник (v${APP_META.appVersion}) — обратная связь`,
  )}`;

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
                    'flex flex-col items-start gap-2 rounded-2xl border p-2.5 text-left transition-all cursor-pointer',
                    active
                      ? 'border-[var(--accent-ochre)] ring-1 ring-[var(--accent-ochre)]'
                      : 'border-[var(--border-soft)] hover:border-[var(--border-strong)]',
                  ].join(' ')}
                >
                  <div
                    className="flex h-8 w-full items-center justify-between rounded-lg border px-2"
                    style={
                      theme.isAuto
                        ? {
                            background:
                              'linear-gradient(110deg, #F7F0E1 52%, #171512 52%)',
                            color: '#262019',
                            borderColor: theme.previewBorder,
                          }
                        : {
                            backgroundColor: theme.previewBg,
                            color: theme.previewInk,
                            borderColor: theme.previewBorder,
                          }
                    }
                  >
                    <span
                      className={[
                        'font-serif text-xs font-medium',
                        theme.isAuto
                          ? 'rounded bg-[#F7F0E1]/90 px-1 text-[#262019]'
                          : '',
                      ].join(' ')}
                    >
                      {theme.isAuto ? '7–20' : 'Аа'}
                    </span>
                    {active && (
                      <CheckIcon
                        className={[
                          'h-3.5 w-3.5',
                          theme.isAuto ? 'text-[#E7DFD2]' : '',
                        ].join(' ')}
                      />
                    )}
                  </div>
                  <span className="text-xs font-medium leading-tight text-[var(--text-primary)]">
                    {theme.label}
                  </span>
                </button>
              );
            })}
          </div>
          {preferences.theme === 'auto' && (
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              С 07:00 до 20:00 включается светлый «Древний папирус», с 20:00 до
              07:00 — ночной «Камень при лампаде».
            </p>
          )}
        </section>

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
          <p className="text-xs text-[var(--text-muted)]">
            Масштабирует весь Молитвенник: молитвы, меню, кнопки и Литургию.
          </p>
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

        <section className="space-y-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3.5">
          <label className="flex items-center justify-between gap-3 text-xs font-medium text-[var(--text-primary)] cursor-pointer">
            <span className="inline-flex items-center gap-2">
              <VolumeIcon className="h-4 w-4 shrink-0 text-[var(--accent-ochre)]" />
              <span>Мягкий звон в конце тишины</span>
            </span>
            <input
              type="checkbox"
              checked={preferences.silenceBellEnabled}
              onChange={(e) => {
                if (e.target.checked) unlockSilenceAudio();
                dispatch({
                  type: 'UPDATE_PREFERENCES',
                  patch: { silenceBellEnabled: e.target.checked },
                });
              }}
              className="h-4 w-4 shrink-0 accent-[var(--accent-ochre)]"
            />
          </label>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Деликатный тёплый обертон в конце паузы тишины (работает на iPhone и
            в браузере, на Android дополняет вибрацию).
          </p>

          <div className="border-t border-[var(--border-soft)] pt-2.5 space-y-2">
            <label className="flex items-center justify-between gap-3 text-xs font-medium text-[var(--text-primary)] cursor-pointer">
              <span className="inline-flex items-center gap-2">
                <BellOffIcon className="h-4 w-4 shrink-0 text-[var(--accent-rubric)]" />
                <span>Не отвлекать во время молитвы</span>
              </span>
              <input
                type="checkbox"
                checked={preferences.dndDuringPrayer}
                onChange={(e) => void handleToggleDndSetting(e.target.checked)}
                className="h-4 w-4 shrink-0 accent-[var(--accent-ochre)]"
              />
            </label>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {androidDnd
                ? 'На Android временно включает системный режим «Не беспокоить» на экранах молитвы и возвращает прежний режим при выходе.'
                : 'Отключает внутренние звуки Молитвенника во время чтения. Также можно переключать колокольчиком в шапке молитвы.'}
            </p>
            {dndHint && (
              <p className="text-xs leading-relaxed text-[var(--accent-ochre)]">
                {dndHint}
              </p>
            )}
            {androidDnd && preferences.dndDuringPrayer && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void openAndroidDndSettings()}
              >
                Проверить доступ Android к «Не беспокоить»
              </Button>
            )}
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
              Путеводитель · Как здесь всё устроено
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

        <StoneDivider variant="line" className="py-1" />

        {/* Спокойный блок «О приложении» (обратная связь, добровольная поддержка, политика для RuStore) */}
        <section className="space-y-3 pb-2" aria-label="О приложении">
          <RubricLabel>О приложении</RubricLabel>

          {/* 1. Обратная связь */}
          <div className="space-y-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/65 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Написать разработчику
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                  {APP_META.developerEmail}
                </p>
              </div>
              <a
                href={feedbackMailto}
                className="inline-flex shrink-0 items-center rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
              >
                Написать
              </a>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[var(--border-soft)]/80 pt-2">
              <span className="text-[11px] text-[var(--text-muted)]">
                Вопросы, ошибки или тёплые пожелания
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="shrink-0 text-[11px] font-medium text-[var(--accent-ochre)] hover:underline cursor-pointer"
              >
                {emailCopied ? 'Скопировано' : 'Скопировать адрес'}
              </button>
            </div>
          </div>

          {/* 2. Добровольная поддержка проекта */}
          {APP_META.showSupportSection && (
            <div className="space-y-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/65 p-3.5">
              <button
                type="button"
                onClick={handleSupportClick}
                className="flex w-full items-start justify-between gap-3 text-left cursor-pointer"
              >
                <div className="space-y-1">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <HeartIcon className="h-3.5 w-3.5 text-[var(--accent-rubric)]" />
                    <span>Поддержать проект</span>
                  </p>
                  <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    Молитвенник бесплатен и без рекламы. Если он помогает вам в
                    молитве, можно добровольно поддержать развитие.
                  </p>
                </div>
              </button>
              {showSupportNotice && !APP_META.supportUrl.trim() && (
                <p className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  Реквизиты поддержки появятся в ближайшем обновлении. Спасибо за
                  тёплое участие!
                </p>
              )}
            </div>
          )}

          {/* 3. Проверка обновлений (PWA) */}
          <div className="space-y-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/65 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Обновление приложения
              </span>
              {needRefresh ? (
                <Button
                  variant="ochre"
                  size="sm"
                  onClick={() => void applyPwaUpdate()}
                  disabled={isUpdating}
                >
                  <RefreshCwIcon
                    className={['h-3.5 w-3.5', isUpdating ? 'animate-spin' : ''].join(' ')}
                  />
                  Обновить сейчас
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleCheckUpdates()}
                  disabled={isCheckingUpdate}
                >
                  <RefreshCwIcon
                    className={[
                      'h-3.5 w-3.5 text-[var(--accent-ochre)]',
                      isCheckingUpdate ? 'animate-spin' : '',
                    ].join(' ')}
                  />
                  Проверить обновления
                </Button>
              )}
            </div>
            {updateCheckStatus && (
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {updateCheckStatus}
              </p>
            )}
          </div>

          {/* 4. Политика конфиденциальности */}
          <button
            type="button"
            onClick={() => setIsPrivacyOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 py-2.5 text-left text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <span>Политика конфиденциальности</span>
            <span className="text-[11px] text-[var(--text-muted)]">Читать</span>
          </button>

          {/* 4. Тихая подпись версии */}
          <p className="pt-1 text-center text-[11px] text-[var(--text-muted)]">
            Молитвенник · версия {APP_META.appVersion}
          </p>
        </section>
      </div>

      <BottomSheet
        open={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
        title="Политика конфиденциальности"
        subtitle={`Молитвенник · версия ${APP_META.appVersion}`}
      >
        <div className="space-y-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          <p className="text-[var(--text-primary)]">
            «Молитвенник» — полностью автономное офлайн-приложение. Мы уважаем
            тишину и неприкосновенность вашей личной молитвы.
          </p>
          <div className="space-y-1.5">
            <p className="font-semibold text-[var(--text-primary)]">
              1. Какие данные хранятся
            </p>
            <p>
              Помянник (имена и заметки), черновик к исповеди, избранные псалмы и
              молитвы, а также настройки чтения и напоминаний хранятся только
              локально в памяти вашего устройства.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold text-[var(--text-primary)]">
              2. Передача данных и аналитика
            </p>
            <p>
              Приложение не требует регистрации, не содержит рекламы, скрытых
              трекеров и сторонней аналитики. Ваши записи никуда не отправляются
              и не передаются третьим лицам.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold text-[var(--text-primary)]">
              3. Управление и удаление данных
            </p>
            <p>
              Вы можете в любой момент сохранить локальную резервную копию в JSON
              или полностью удалить все записи, очистив данные приложения в
              настройках телефона.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold text-[var(--text-primary)]">
              4. Контакт для связи
            </p>
            <p>
              По вопросам конфиденциальности можно написать на{' '}
              <span className="font-medium text-[var(--text-primary)]">
                {APP_META.developerEmail}
              </span>
              .
            </p>
          </div>
        </div>
      </BottomSheet>
    </BottomSheet>
  );
}
