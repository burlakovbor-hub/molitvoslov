import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

/**
 * Мягкая, ощутимая микро-вибрация при завершении таймера тишины
 * или режима «По таймеру», чтобы можно было стоять с закрытыми глазами.
 */
export async function triggerTimerDoneHaptic(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style: ImpactStyle.Medium });
      window.setTimeout(() => {
        void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
      }, 140);
      return;
    } catch {
      try {
        await Haptics.vibrate({ duration: 120 });
        return;
      } catch {
        // Падаем на веб-фолбэк ниже
      }
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([80, 60, 80]);
    } catch {
      // Тихо игнорируем ограничения браузера
    }
  }
}
