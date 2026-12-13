import { useEffect, useState } from 'react';
import { isNativePlatform } from '../services/nativeBridge';

export interface OfflineReadyStatus {
  isOfflineReady: boolean;
  isOnline: boolean;
}

/**
 * Отслеживает готовность приложения к работе офлайн (активный Service Worker
 * в веб/PWA-версии или встроенные ассеты внутри нативного APK)
 * и текущее состояние сетевого подключения.
 */
export function useOfflineReadyStatus(): OfflineReadyStatus {
  const native = isNativePlatform();

  const [isOfflineReady, setIsOfflineReady] = useState<boolean>(() => {
    if (native) return true;
    if (typeof navigator === 'undefined') return false;
    return Boolean(navigator.serviceWorker?.controller);
  });
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    if (typeof navigator === 'undefined') return true;
    return navigator.onLine;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (native) {
      setIsOfflineReady(true);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }

    const sw = navigator.serviceWorker;
    const checkSwRegistration = async () => {
      if (!sw) return;
      if (sw.controller) {
        setIsOfflineReady(true);
        return;
      }
      try {
        const reg = await sw.getRegistration();
        if (reg?.active) {
          setIsOfflineReady(true);
        }
      } catch {
        // Игнорируем ограничения доступа к SW
      }
    };

    const handleControllerChange = () => {
      setIsOfflineReady(true);
    };

    checkSwRegistration();
    sw?.addEventListener?.('controllerchange', handleControllerChange);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      sw?.removeEventListener?.('controllerchange', handleControllerChange);
    };
  }, [native]);

  return { isOfflineReady, isOnline };
}
