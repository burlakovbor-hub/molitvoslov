import { useEffect, useState } from 'react';
import { useAppStore } from '../../store';
import {
  checkNativeNotificationPermission,
  isNativePlatform,
  requestNativeNotificationPermission,
  sendNativeTestNotification,
  syncNativeReminders,
} from '../../services/nativeBridge';
import {
  countEnabledReminderSlots,
  downloadRemindersIcs,
  getNotificationPermission,
  REMINDER_SLOT_META,
  requestNotificationPermission,
  sendReminderNotification,
  type BrowserNotificationPermissionState,
} from '../../utils/reminders';
import { Badge, BellIcon, BottomSheet, Button, CalendarIcon } from '../ui';

interface RemindersSheetProps {
  open: boolean;
  onClose: () => void;
}

export function RemindersSheet({ open, onClose }: RemindersSheetProps) {
  const { state, dispatch } = useAppStore();
  const reminders = state.preferences.reminders;
  const nativePlatform = isNativePlatform();

  const [permission, setPermission] = useState<BrowserNotificationPermissionState>(
    () => (nativePlatform ? 'default' : getNotificationPermission()),
  );
  const [icsFeedback, setIcsFeedback] = useState<string | null>(null);
  const [notifyFeedback, setNotifyFeedback] = useState<string | null>(null);
  const [showSecondaryIcs, setShowSecondaryIcs] = useState(false);

  const enabledSlotsCount = countEnabledReminderSlots(reminders);

  useEffect(() => {
    if (!open || !nativePlatform) return;
    let cancelled = false;
    void checkNativeNotificationPermission().then((next) => {
      if (!cancelled) {
        setPermission(next);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open, nativePlatform]);

  const handleToggleMaster = async (enabled: boolean) => {
    const nextReminders = { ...reminders, enabled };
    dispatch({
      type: 'UPDATE_REMINDERS',
      patch: { enabled },
    });

    if (!nativePlatform) return;

    const result = await syncNativeReminders(nextReminders, REMINDER_SLOT_META, {
      requestPermissionIfNeeded: enabled,
    });
    setPermission(result.permission);

    if (!enabled) {
      setNotifyFeedback('Системные напоминания выключены и сняты с расписания.');
    } else if (result.ok) {
      setNotifyFeedback(
        result.scheduledCount > 0
          ? `Запланировано ежедневных системных уведомлений: ${result.scheduledCount}.`
          : 'Напоминания включены. Отметьте хотя бы один якорь дня выше.',
      );
    } else if (result.permission === 'denied') {
      setNotifyFeedback(
        'Разрешение на уведомления отключено в системе. Откройте Настройки Android → Приложения → Молитвенник → Уведомления.',
      );
    }
  };

  const handleRequestPermission = async () => {
    if (nativePlatform) {
      const next = await requestNativeNotificationPermission();
      setPermission(next);
      if (next === 'granted') {
        const nextReminders = reminders.enabled
          ? reminders
          : { ...reminders, enabled: true };
        if (!reminders.enabled) {
          dispatch({ type: 'UPDATE_REMINDERS', patch: { enabled: true } });
        }
        const result = await syncNativeReminders(
          nextReminders,
          REMINDER_SLOT_META,
          { requestPermissionIfNeeded: false },
        );
        setNotifyFeedback(
          result.scheduledCount > 0
            ? `Разрешение получено. Запланировано ежедневных уведомлений: ${result.scheduledCount}.`
            : 'Разрешение получено. Выберите нужные якоря дня выше.',
        );
      } else if (next === 'denied') {
        setNotifyFeedback(
          'Система запретила уведомления. Вы можете включить их в Настройках Android → Приложения → Молитвенник → Уведомления.',
        );
      }
      return;
    }

    const next = await requestNotificationPermission();
    setPermission(next);
    if (next === 'granted') {
      if (!reminders.enabled) {
        dispatch({ type: 'UPDATE_REMINDERS', patch: { enabled: true } });
      }
      setNotifyFeedback(
        'Разрешение получено. Напоминания будут приходить, пока приложение открыто.',
      );
    } else if (next === 'denied') {
      setNotifyFeedback(
        'Браузер запретил уведомления. Вы можете разрешить их в настройках сайта или экспортировать расписание в календарь (.ics).',
      );
    }
  };

  const handleTestNotification = async () => {
    if (nativePlatform) {
      const hour6 = REMINDER_SLOT_META.find((item) => item.id === 'hour6');
      const sent = await sendNativeTestNotification(
        hour6?.notificationTitle ?? 'Молитвенник · Проверка',
        hour6?.invitationText ?? '6-й час: остановитесь на пару минут, выдохните',
      );
      const nextPerm = await checkNativeNotificationPermission();
      setPermission(nextPerm);
      setNotifyFeedback(
        sent
          ? 'Тестовое системное уведомление придёт через секунду.'
          : 'Не удалось запланировать уведомление. Проверьте разрешения в настройках Android.',
      );
      return;
    }

    const sent = sendReminderNotification('hour6');
    setNotifyFeedback(
      sent
        ? 'Тестовое уведомление отправлено.'
        : 'Не удалось показать уведомление. Проверьте разрешения браузера.',
    );
  };

  const handleDownloadIcs = () => {
    if (enabledSlotsCount === 0) {
      setIcsFeedback('Включите хотя бы один временной якорь выше.');
      return;
    }
    const ok = downloadRemindersIcs(reminders);
    setIcsFeedback(
      ok
        ? 'Файл molitvennik-napominaniya.ics скачан. Откройте его, чтобы добавить ежедневные напоминания в календарь телефона.'
        : 'Не удалось сформировать файл календаря.',
    );
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Напоминания-якоря"
      subtitle="Мягкие приглашения остановиться на минуту — без упрёков и счётчиков пропусков"
    >
      <div className="space-y-5">
        <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3.5">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Включить напоминания в приложении
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Тёплые сигналы для выбранных часов, без звукового давления.
              </p>
            </div>
            <input
              type="checkbox"
              checked={reminders.enabled}
              onChange={(e) => {
                void handleToggleMaster(e.target.checked);
              }}
              className="h-5 w-5 shrink-0 accent-[var(--accent-ochre)]"
            />
          </label>
        </section>

        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Якоря дня
            </p>
            <Badge tone="neutral">Выбрано: {enabledSlotsCount}</Badge>
          </div>

          <div className="space-y-2">
            {REMINDER_SLOT_META.map((slotMeta) => {
              const slotSetting = reminders[slotMeta.id];
              return (
                <div
                  key={slotMeta.id}
                  className={[
                    'rounded-2xl border p-3 transition-colors',
                    slotSetting.enabled
                      ? 'border-[var(--border-strong)] bg-[var(--bg-card)]'
                      : 'border-[var(--border-soft)] bg-[var(--bg-subtle)]/60',
                  ].join(' ')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex flex-1 items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slotSetting.enabled}
                        onChange={(e) =>
                          dispatch({
                            type: 'UPDATE_REMINDER_SLOT',
                            slot: slotMeta.id,
                            patch: { enabled: e.target.checked },
                          })
                        }
                        className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent-ochre)]"
                      />
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                          {slotMeta.label}
                        </p>
                        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                          {slotMeta.invitationText}
                        </p>
                      </div>
                    </label>

                    <input
                      type="time"
                      aria-label={`Время для слота ${slotMeta.label}`}
                      value={slotSetting.time}
                      onChange={(e) =>
                        dispatch({
                          type: 'UPDATE_REMINDER_SLOT',
                          slot: slotMeta.id,
                          patch: { time: e.target.value },
                        })
                      }
                      className="shrink-0 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] outline-none focus:border-[var(--accent-ochre)]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section
          className={[
            'space-y-2.5 rounded-2xl border border-[var(--border-soft)] p-3.5',
            nativePlatform ? 'bg-[var(--accent-ochre-soft)]' : 'bg-[var(--bg-card)]',
          ].join(' ')}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BellIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
              <p
                className={[
                  'text-xs font-medium uppercase tracking-wider',
                  nativePlatform
                    ? 'text-[var(--accent-ochre)]'
                    : 'text-[var(--text-muted)]',
                ].join(' ')}
              >
                {nativePlatform
                  ? 'Системные уведомления Android'
                  : 'Уведомления в браузере'}
              </p>
            </div>
            <Badge
              tone={
                permission === 'granted'
                  ? 'ochre'
                  : permission === 'denied'
                    ? 'crisis'
                    : 'neutral'
              }
            >
              {permission === 'granted'
                ? 'Разрешены'
                : permission === 'denied'
                  ? 'Запрещены'
                  : permission === 'unsupported'
                    ? 'Недоступны'
                    : 'Не настроены'}
            </Badge>
          </div>

          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            {nativePlatform
              ? 'Настоящие системные уведомления работают полностью офлайн по расписанию — даже когда приложение закрыто или телефон заблокирован.'
              : 'Пока вкладка или PWA-приложение открыто в фоне, браузер сможет мягко показывать приглашения в выбранные минуты.'}
          </p>

          <div className="flex flex-wrap gap-2">
            {(permission === 'default' ||
              (nativePlatform && permission === 'denied')) && (
              <Button
                variant={nativePlatform ? 'ochre' : 'secondary'}
                size="sm"
                onClick={() => {
                  void handleRequestPermission();
                }}
              >
                {permission === 'denied'
                  ? 'Запросить разрешение ещё раз'
                  : 'Разрешить уведомления'}
              </Button>
            )}
            {permission === 'granted' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  void handleTestNotification();
                }}
              >
                Проверить уведомление
              </Button>
            )}
          </div>

          {notifyFeedback && (
            <p className="text-xs leading-relaxed text-[var(--accent-ochre)]">
              {notifyFeedback}
            </p>
          )}
        </section>

        {nativePlatform ? (
          <section className="space-y-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/60 p-3">
            <button
              type="button"
              onClick={() => setShowSecondaryIcs((prev) => !prev)}
              className="flex w-full items-center justify-between gap-2 text-left text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <CalendarIcon className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <span>Дополнительно: экспорт расписания в календарь (.ics)</span>
              </span>
              <span className="text-[11px] text-[var(--accent-ochre)]">
                {showSecondaryIcs ? 'Скрыть' : 'Показать'}
              </span>
            </button>

            {showSecondaryIcs && (
              <div className="space-y-2.5 pt-1">
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Если хотите дополнительно видеть якоря в системном календаре,
                  можно сохранить файл <code>.ics</code> с ежедневным повтором.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  onClick={handleDownloadIcs}
                >
                  <CalendarIcon className="h-4 w-4" />
                  Скачать для календаря (.ics)
                </Button>
                {icsFeedback && (
                  <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                    {icsFeedback}
                  </p>
                )}
              </div>
            )}
          </section>
        ) : (
          <section className="space-y-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--accent-ochre-soft)] p-3.5">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
                Надёжно для iOS и Android
              </p>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              На телефонах браузер часто засыпает, когда закрыт. Добавьте
              выбранные якоря в системный календарь в 1 клик — ежедневные
              напоминания (<code>RRULE:FREQ=DAILY</code>) будут приходить всегда.
            </p>

            <Button
              variant="ochre"
              size="md"
              fullWidth
              onClick={handleDownloadIcs}
            >
              <CalendarIcon className="h-4 w-4" />
              Скачать для календаря (.ics)
            </Button>

            {icsFeedback && (
              <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                {icsFeedback}
              </p>
            )}
          </section>
        )}
      </div>
    </BottomSheet>
  );
}
