import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { isNativePlatform } from './nativeBridge';

export interface PwaUpdateState {
  needRefresh: boolean;
  offlineReady: boolean;
  isUpdating: boolean;
}

type Listener = (state: PwaUpdateState) => void;

let currentState: PwaUpdateState = {
  needRefresh: false,
  offlineReady: false,
  isUpdating: false,
};

const listeners = new Set<Listener>();
let swUpdateFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let swRegistration: ServiceWorkerRegistration | null = null;
let initialized = false;

function emit(patch: Partial<PwaUpdateState>) {
  currentState = { ...currentState, ...patch };
  listeners.forEach((listener) => listener(currentState));
}

export function initPwaUpdates(): void {
  if (
    initialized ||
    isNativePlatform() ||
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator)
  ) {
    return;
  }
  initialized = true;

  swUpdateFn = registerSW({
    immediate: true,
    onNeedRefresh() {
      emit({ needRefresh: true });
    },
    onOfflineReady() {
      emit({ offlineReady: true });
    },
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        swRegistration = registration;
        if (registration.waiting) {
          emit({ needRefresh: true });
        }
        // Спокойно проверяем обновления раз в час, пока вкладка открыта
        window.setInterval(() => {
          if (navigator.onLine) {
            void registration.update().catch(() => {});
          }
        }, 60 * 60 * 1000);
      }
    },
  });
}

export async function applyPwaUpdate(): Promise<void> {
  if (!swUpdateFn) {
    window.location.reload();
    return;
  }
  emit({ isUpdating: true });
  try {
    await swUpdateFn(true);
  } catch {
    window.location.reload();
  }
}

export type PwaCheckResult =
  | 'update_available'
  | 'up_to_date'
  | 'offline'
  | 'native'
  | 'unsupported';

export async function checkForPwaUpdates(): Promise<PwaCheckResult> {
  if (isNativePlatform()) return 'native';
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return 'unsupported';
  }
  if (!navigator.onLine) {
    return 'offline';
  }
  if (currentState.needRefresh) {
    return 'update_available';
  }

  try {
    const reg =
      swRegistration ?? (await navigator.serviceWorker.getRegistration()) ?? null;
    if (!reg) {
      return 'up_to_date';
    }
    swRegistration = reg;
    await reg.update();
    if (reg.waiting || reg.installing) {
      // Если новый SW начал установку, ждём появления waiting
      if (reg.waiting) {
        emit({ needRefresh: true });
        return 'update_available';
      }
      const installing = reg.installing;
      if (installing) {
        await new Promise<void>((resolve) => {
          const timeout = window.setTimeout(resolve, 4000);
          installing.addEventListener('statechange', () => {
            if (
              installing.state === 'installed' ||
              installing.state === 'redundant'
            ) {
              window.clearTimeout(timeout);
              resolve();
            }
          });
        });
        if (reg.waiting) {
          emit({ needRefresh: true });
          return 'update_available';
        }
      }
    }
    return currentState.needRefresh ? 'update_available' : 'up_to_date';
  } catch {
    return 'up_to_date';
  }
}

export function usePwaUpdates(): PwaUpdateState {
  const [state, setState] = useState<PwaUpdateState>(currentState);

  useEffect(() => {
    setState(currentState);
    listeners.add(setState);
    return () => {
      listeners.delete(setState);
    };
  }, []);

  return state;
}
