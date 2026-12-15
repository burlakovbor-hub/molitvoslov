import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';
import type {
  ReminderPreferences,
  ReminderSlotId,
  ThemePreference,
} from '../types';

export type UnifiedNotificationPermission =
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported';

export interface NativeReminderSlotInput {
  id: ReminderSlotId;
  notificationTitle: string;
  invitationText: string;
}

export interface NativeReminderSyncResult {
  ok: boolean;
  permission: UnifiedNotificationPermission;
  scheduledCount: number;
}

export const NATIVE_REMINDER_IDS: Record<ReminderSlotId, number> = {
  morning: 1001,
  hour3: 1002,
  hour6: 1003,
  hour9: 1004,
  evening: 1005,
};

const ALL_NATIVE_REMINDER_IDS = Object.values(NATIVE_REMINDER_IDS);
const NATIVE_TEST_NOTIFICATION_ID = 1099;
const NATIVE_REMINDER_CHANNEL_ID = 'molitvoslov_anchors';

const STATUS_BAR_THEME_CONFIG: Record<
  ThemePreference,
  { color: string; style: Style }
> = {
  // В @capacitor/status-bar:
  // Style.Light = светлый фон -> тёмные иконки строки состояния (setAppearanceLightStatusBars(true))
  // Style.Dark  = тёмный фон  -> светлые иконки строки состояния (setAppearanceLightStatusBars(false))
  warm_light: { color: '#F7F0E1', style: Style.Light },
  sepia: { color: '#EFE5D1', style: Style.Light },
  night: { color: '#171512', style: Style.Dark },
};

export function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function isAndroidNative(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

function mapCapacitorPermission(state: string): UnifiedNotificationPermission {
  if (state === 'granted') return 'granted';
  if (state === 'denied') return 'denied';
  return 'default';
}

function parseTimeHHMM(
  time: string,
): { hour: number; minute: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }
  return { hour, minute };
}

/**
 * Синхронизирует цвет фона и стиль иконок строки состояния Android с выбранной темой.
 */
export async function syncNativeStatusBar(
  theme: ThemePreference,
): Promise<void> {
  if (!isNativePlatform()) return;
  const cfg = STATUS_BAR_THEME_CONFIG[theme];

  try {
    await StatusBar.setStyle({ style: cfg.style });
  } catch {
    // Тихо игнорируем неподдерживаемые режимы на конкретном устройстве
  }

  try {
    await StatusBar.setBackgroundColor({ color: cfg.color });
  } catch {
    // На Android 15+ setBackgroundColor может не применяться при edge-to-edge
  }
}

let channelCreated = false;

async function ensureNativeReminderChannel(): Promise<void> {
  if (!isAndroidNative() || channelCreated) return;
  try {
    await LocalNotifications.createChannel({
      id: NATIVE_REMINDER_CHANNEL_ID,
      name: 'Напоминания-якоря',
      description: 'Мягкие ежедневные приглашения к тишине и молитве',
      importance: 3,
      vibration: true,
    });
    channelCreated = true;
  } catch {
    // Канал мог уже существовать или устройство использует канал по умолчанию
  }
}

export async function checkNativeNotificationPermission(): Promise<UnifiedNotificationPermission> {
  if (!isNativePlatform()) return 'unsupported';
  try {
    const status = await LocalNotifications.checkPermissions();
    return mapCapacitorPermission(status.display);
  } catch {
    return 'unsupported';
  }
}

export async function requestNativeNotificationPermission(): Promise<UnifiedNotificationPermission> {
  if (!isNativePlatform()) return 'unsupported';
  try {
    const status = await LocalNotifications.requestPermissions();
    return mapCapacitorPermission(status.display);
  } catch {
    return checkNativeNotificationPermission();
  }
}

export async function cancelAllNativeReminders(): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await LocalNotifications.cancel({
      notifications: ALL_NATIVE_REMINDER_IDS.map((id) => ({ id })),
    });
  } catch {
    // Игнорируем ошибку, если отменяемых уведомлений ещё нет
  }
}

/**
 * Синхронизирует ежедневные системные уведомления Android с настройками пользователя.
 * Сначала отменяет все прежние ID слотов, затем планирует только включённые.
 */
export async function syncNativeReminders(
  reminders: ReminderPreferences,
  slotsMeta: NativeReminderSlotInput[],
  options?: { requestPermissionIfNeeded?: boolean },
): Promise<NativeReminderSyncResult> {
  if (!isNativePlatform()) {
    return { ok: false, permission: 'unsupported', scheduledCount: 0 };
  }

  let permission = await checkNativeNotificationPermission();

  if (!reminders.enabled) {
    await cancelAllNativeReminders();
    return { ok: true, permission, scheduledCount: 0 };
  }

  if (permission !== 'granted' && options?.requestPermissionIfNeeded) {
    permission = await requestNativeNotificationPermission();
  }

  await cancelAllNativeReminders();

  if (permission !== 'granted') {
    return { ok: false, permission, scheduledCount: 0 };
  }

  await ensureNativeReminderChannel();

  const notifications = [];
  for (const meta of slotsMeta) {
    const slot = reminders[meta.id];
    if (!slot?.enabled) continue;
    const parsed = parseTimeHHMM(slot.time);
    if (!parsed) continue;

    notifications.push({
      id: NATIVE_REMINDER_IDS[meta.id],
      title: meta.notificationTitle,
      body: meta.invitationText,
      channelId: NATIVE_REMINDER_CHANNEL_ID,
      smallIcon: 'ic_stat_prayer',
      iconColor: '#9A3B2E',
      autoCancel: true,
      schedule: {
        on: {
          hour: parsed.hour,
          minute: parsed.minute,
        },
        repeats: true,
        allowWhileIdle: true,
      },
      extra: { slot: meta.id },
    });
  }

  if (notifications.length === 0) {
    return { ok: true, permission: 'granted', scheduledCount: 0 };
  }

  try {
    await LocalNotifications.schedule({ notifications });
    return {
      ok: true,
      permission: 'granted',
      scheduledCount: notifications.length,
    };
  } catch {
    return { ok: false, permission, scheduledCount: 0 };
  }
}

export async function sendNativeTestNotification(
  title: string,
  body: string,
): Promise<boolean> {
  if (!isNativePlatform()) return false;

  let permission = await checkNativeNotificationPermission();
  if (permission !== 'granted') {
    permission = await requestNativeNotificationPermission();
  }
  if (permission !== 'granted') return false;

  await ensureNativeReminderChannel();

  try {
    await LocalNotifications.cancel({
      notifications: [{ id: NATIVE_TEST_NOTIFICATION_ID }],
    });
  } catch {
    // Продолжаем даже если прежнего тестового уведомления не было
  }

  try {
    await LocalNotifications.schedule({
      notifications: [
        {
          id: NATIVE_TEST_NOTIFICATION_ID,
          title,
          body,
          channelId: NATIVE_REMINDER_CHANNEL_ID,
          smallIcon: 'ic_stat_prayer',
          iconColor: '#9A3B2E',
          autoCancel: true,
          foreground: true,
          schedule: {
            at: new Date(Date.now() + 1000),
          },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

// ============================================================================
// Стек обработчиков аппаратной кнопки «Назад» на Android
// ============================================================================

type BackHandlerEntry = {
  id: number;
  handler: () => boolean | void;
};

let nextBackHandlerId = 1;
const backHandlerStack: BackHandlerEntry[] = [];

export function registerBackHandler(handler: () => boolean | void): () => void {
  const id = nextBackHandlerId;
  nextBackHandlerId += 1;
  backHandlerStack.push({ id, handler });

  return () => {
    const idx = backHandlerStack.findIndex((entry) => entry.id === id);
    if (idx >= 0) {
      backHandlerStack.splice(idx, 1);
    }
  };
}

/**
 * Вызывает самый верхний активный обработчик «Назад» (например, открытый BottomSheet
 * или экран чтения псалма/акафиста/канона). Возвращает true, если нажатие обработано.
 */
export function dispatchRegisteredBackHandler(): boolean {
  for (let i = backHandlerStack.length - 1; i >= 0; i -= 1) {
    const result = backHandlerStack[i].handler();
    if (result !== false) {
      return true;
    }
  }
  return false;
}

/**
 * Хук для автоматической регистрации обработчика аппаратной кнопки «Назад»,
 * пока открыт модальный лист или вложенный экран чтения.
 */
export function useBackButtonHandler(
  active: boolean,
  onBack: () => void,
): void {
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!active) return;
    return registerBackHandler(() => {
      onBackRef.current();
      return true;
    });
  }, [active]);
}

export async function minimizeOrExitNativeApp(): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await CapApp.minimizeApp();
  } catch {
    try {
      await CapApp.exitApp();
    } catch {
      // Игнорируем, если платформа не поддерживает сворачивание/выход
    }
  }
}

/**
 * Подписывается на аппаратную кнопку «Назад» Android.
 * Безопасно ничего не делает в веб/PWA-версии.
 */
export function subscribeNativeBackButton(onBackButton: () => void): () => void {
  if (!isNativePlatform()) {
    return () => {};
  }

  let disposed = false;
  let removeHandle: (() => Promise<void>) | null = null;

  CapApp.addListener('backButton', () => {
    onBackButton();
  })
    .then((handle) => {
      if (disposed) {
        void handle.remove();
      } else {
        removeHandle = () => handle.remove();
      }
    })
    .catch(() => {
      // Игнорируем ошибку подписки в не-нативном окружении
    });

  return () => {
    disposed = true;
    if (removeHandle) {
      void removeHandle();
    }
  };
}
