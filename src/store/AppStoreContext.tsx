import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import type {
  AppState,
  CommemorationCard,
  ResolvedTheme,
  ThemePreference,
} from '../types';
import { syncNativeStatusBar } from '../services/nativeBridge';
import { appReducer, type AppAction } from './reducer';
import { selectCommemorationsForSession } from './rotation';
import { loadAppState, saveAppState } from './storage';

const THEME_META_COLORS: Record<ResolvedTheme, string> = {
  warm_light: '#F7F0E1',
  sepia: '#EFE5D1',
  night: '#171512',
};

/**
 * Определяет фактическую тему оформления.
 * В режиме 'auto': с 07:00 до 20:00 — «Древний папирус» (warm_light),
 * с 20:00 до 07:00 — «Камень при лампаде» (night).
 */
export function resolveThemeByTime(
  theme: ThemePreference,
  date: Date = new Date(),
): ResolvedTheme {
  if (theme !== 'auto') {
    return theme;
  }
  const hour = date.getHours();
  return hour >= 7 && hour < 20 ? 'warm_light' : 'night';
}

interface AppStoreContextValue {
  state: AppState;
  resolvedTheme: ResolvedTheme;
  dispatch: Dispatch<AppAction>;
  getSessionCommemorations: (limitOverride?: number) => CommemorationCard[];
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, loadAppState);
  const [autoTick, setAutoTick] = useState(0);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // В авто-режиме проверяем время при возврате в приложение и каждые 2 минуты
  useEffect(() => {
    if (state.preferences.theme !== 'auto') return;

    const refresh = () => setAutoTick((prev) => prev + 1);
    const interval = window.setInterval(refresh, 120_000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [state.preferences.theme]);

  const resolvedTheme = useMemo(
    () => resolveThemeByTime(state.preferences.theme),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.preferences.theme, autoTick],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.dataset.fontSize = state.preferences.fontSize;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_META_COLORS[resolvedTheme]);
    }

    void syncNativeStatusBar(resolvedTheme);
  }, [resolvedTheme, state.preferences.fontSize]);

  const getSessionCommemorations = useCallback(
    (limitOverride?: number) =>
      selectCommemorationsForSession(
        state.commemorations,
        state.commemorationSettings,
        limitOverride,
      ),
    [state.commemorations, state.commemorationSettings],
  );

  const value = useMemo(
    () => ({
      state,
      resolvedTheme,
      dispatch,
      getSessionCommemorations,
    }),
    [state, resolvedTheme, getSessionCommemorations],
  );

  return (
    <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
  );
}

export function useAppStore(): AppStoreContextValue {
  const context = useContext(AppStoreContext);
  if (!context) {
    throw new Error('useAppStore must be used inside <AppStoreProvider>');
  }
  return context;
}
