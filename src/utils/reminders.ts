import { useEffect, useRef } from 'react';
import type { ReminderPreferences, ReminderSlotId } from '../types';
import {
  isNativePlatform,
  syncNativeReminders,
} from '../services/nativeBridge';

export interface ReminderSlotMeta {
  id: ReminderSlotId;
  label: string;
  notificationTitle: string;
  invitationText: string;
}

export const REMINDER_SLOT_META: ReminderSlotMeta[] = [
  {
    id: 'morning',
    label: 'Утро',
    notificationTitle: 'Молитвослов · Утренний якорь',
    invitationText: 'Утро: 5 минут тишины перед началом дня',
  },
  {
    id: 'hour3',
    label: '3-й час',
    notificationTitle: 'Молитвослов · 3-й час',
    invitationText: '3-й час: короткая остановка в делах — вдохни и вспомни о Боге',
  },
  {
    id: 'hour6',
    label: '6-й час',
    notificationTitle: 'Молитвослов · 6-й час',
    invitationText: '6-й час: остановись на пару минут, выдохни',
  },
  {
    id: 'hour9',
    label: '9-й час',
    notificationTitle: 'Молитвослов · 9-й час',
    invitationText: '9-й час: тихий перерыв во второй половине дня',
  },
  {
    id: 'evening',
    label: 'Вечер',
    notificationTitle: 'Молитвослов · Вечерний якорь',
    invitationText: 'Вечер: отдай этот день в руки Божии',
  },
];

const FIRED_LOG_KEY = 'molitvoslov_reminders_fired_v1';

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function formatIcsLocalDateTime(date: Date): string {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}${pad2(date.getMinutes())}${pad2(date.getSeconds())}`
  );
}

function formatIcsUtcTimestamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function parseSlotTime(time: string): { hours: number; minutes: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return { hours, minutes };
}

export function countEnabledReminderSlots(reminders: ReminderPreferences): number {
  return REMINDER_SLOT_META.filter((slot) => reminders[slot.id].enabled).length;
}

/**
 * Генерирует стандартный календарный файл `.ics` (RFC 5545)
 * с ежедневными повторяющимися напоминаниями (`RRULE:FREQ=DAILY`) и будильником `VALARM`.
 */
export function generateRemindersIcs(
  reminders: ReminderPreferences,
  baseDate = new Date(),
): string {
  const enabledSlots = REMINDER_SLOT_META.filter(
    (meta) => reminders[meta.id].enabled,
  );
  if (enabledSlots.length === 0) {
    return '';
  }

  const dtStamp = formatIcsUtcTimestamp(baseDate);
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Molitvoslov Nastavnik//Reminders//RU',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Молитвослов — напоминания-якоря',
  ];

  for (const meta of enabledSlots) {
    const parsed = parseSlotTime(reminders[meta.id].time) ?? {
      hours: 9,
      minutes: 0,
    };

    const start = new Date(
      baseDate.getFullYear(),
      baseDate.getMonth(),
      baseDate.getDate(),
      parsed.hours,
      parsed.minutes,
      0,
      0,
    );
    const end = new Date(start.getTime() + 5 * 60 * 1000);

    const summary = escapeIcsText(meta.invitationText);
    const description = escapeIcsText(
      `${meta.invitationText}. Мягкое напоминание без давления: если сейчас нет сил, достаточно пары минут тишины.`,
    );

    lines.push(
      'BEGIN:VEVENT',
      `UID:molitvoslov-${meta.id}@molitvoslov.local`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${formatIcsLocalDateTime(start)}`,
      `DTEND:${formatIcsLocalDateTime(end)}`,
      'RRULE:FREQ=DAILY',
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${summary}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');
  return `${lines.join('\r\n')}\r\n`;
}

export function downloadRemindersIcs(reminders: ReminderPreferences): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return false;
  }

  const icsContent = generateRemindersIcs(reminders);
  if (!icsContent) {
    return false;
  }

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'molitvoslov-napominaniya.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export type BrowserNotificationPermissionState =
  | NotificationPermission
  | 'unsupported';

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): BrowserNotificationPermissionState {
  if (!isNotificationSupported()) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<BrowserNotificationPermissionState> {
  if (!isNotificationSupported()) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return getNotificationPermission();
  }
}

export function sendReminderNotification(slot: ReminderSlotId): boolean {
  if (getNotificationPermission() !== 'granted') {
    return false;
  }
  const meta = REMINDER_SLOT_META.find((item) => item.id === slot);
  if (!meta) return false;

  try {
    new Notification(meta.notificationTitle, {
      body: meta.invitationText,
      tag: `molitvoslov-reminder-${slot}`,
    });
    return true;
  } catch {
    return false;
  }
}

function readFiredKeys(): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(FIRED_LOG_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function writeFiredKeys(keys: string[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(FIRED_LOG_KEY, JSON.stringify(keys.slice(-30)));
  } catch {
    // Тихо игнорируем ограничения хранилища
  }
}

/**
 * Планировщик напоминаний-якорей:
 * - на Android (Capacitor) синхронизирует настоящие ежедневные системные уведомления;
 * - в веб/PWA-версии использует мягкий браузерный планировщик, пока вкладка открыта.
 */
export function useReminderScheduler(reminders: ReminderPreferences): void {
  const firedInMemoryRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (isNativePlatform()) {
      void syncNativeReminders(reminders, REMINDER_SLOT_META, {
        requestPermissionIfNeeded: false,
      });
      return;
    }

    if (!reminders.enabled || getNotificationPermission() !== 'granted') {
      return;
    }

    const checkDueReminders = () => {
      if (getNotificationPermission() !== 'granted') return;

      const now = new Date();
      const todayKey = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
      const currentHHMM = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;

      const stored = readFiredKeys().filter((key) => key.startsWith(todayKey));
      const firedSet = new Set([...stored, ...firedInMemoryRef.current]);
      let changed = false;

      for (const meta of REMINDER_SLOT_META) {
        const slotSetting = reminders[meta.id];
        if (!slotSetting.enabled || slotSetting.time !== currentHHMM) {
          continue;
        }
        const dedupKey = `${todayKey}-${meta.id}-${currentHHMM}`;
        if (firedSet.has(dedupKey)) {
          continue;
        }
        if (sendReminderNotification(meta.id)) {
          firedSet.add(dedupKey);
          firedInMemoryRef.current.add(dedupKey);
          changed = true;
        }
      }

      if (changed) {
        writeFiredKeys(Array.from(firedSet));
      }
    };

    checkDueReminders();
    const intervalId = window.setInterval(checkDueReminders, 20_000);
    return () => window.clearInterval(intervalId);
  }, [reminders]);
}
