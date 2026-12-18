import { useEffect } from 'react';
import { registerPlugin } from '@capacitor/core';
import { isAndroidNative } from './nativeBridge';

interface PrayerDndNativePlugin {
  isAccessGranted(): Promise<{ granted: boolean }>;
  openSettings(): Promise<void>;
  enable(): Promise<{ granted: boolean; enabled: boolean }>;
  disable(): Promise<{ enabled: boolean }>;
}

const PrayerDnd = registerPlugin<PrayerDndNativePlugin>('PrayerDnd');

export function isAndroidDndSupported(): boolean {
  return isAndroidNative();
}

export async function checkAndroidDndAccess(): Promise<boolean> {
  if (!isAndroidNative()) return false;
  try {
    const res = await PrayerDnd.isAccessGranted();
    return Boolean(res?.granted);
  } catch {
    return false;
  }
}

export async function openAndroidDndSettings(): Promise<void> {
  if (!isAndroidNative()) return;
  try {
    await PrayerDnd.openSettings();
  } catch {
    // Тихо игнорируем
  }
}

export async function enableAndroidPrayerDnd(): Promise<{
  granted: boolean;
  enabled: boolean;
}> {
  if (!isAndroidNative()) {
    return { granted: false, enabled: false };
  }
  try {
    const res = await PrayerDnd.enable();
    return {
      granted: Boolean(res?.granted),
      enabled: Boolean(res?.enabled),
    };
  } catch {
    return { granted: false, enabled: false };
  }
}

export async function disableAndroidPrayerDnd(): Promise<void> {
  if (!isAndroidNative()) return;
  try {
    await PrayerDnd.disable();
  } catch {
    // Тихо игнорируем
  }
}

/**
 * Автоматически включает системный режим «Не беспокоить» на Android
 * на время нахождения пользователя на экране чтения и возвращает
 * прежний режим при выходе или сворачивании приложения.
 */
export function usePrayerDndSession(active: boolean): void {
  useEffect(() => {
    if (!isAndroidNative()) return;

    if (!active) {
      void disableAndroidPrayerDnd();
      return;
    }

    let cancelled = false;

    const activateIfGranted = async () => {
      const granted = await checkAndroidDndAccess();
      if (!cancelled && granted) {
        await enableAndroidPrayerDnd();
      }
    };

    void activateIfGranted();

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        void disableAndroidPrayerDnd();
      } else if (document.visibilityState === 'visible' && !cancelled) {
        void activateIfGranted();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      void disableAndroidPrayerDnd();
    };
  }, [active]);
}
