import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { AppState, CommemorationCard, ThemePreference } from '../types';
import { syncNativeStatusBar } from '../services/nativeBridge';
import { appReducer, type AppAction } from './reducer';
import { selectCommemorationsForSession } from './rotation';
import { loadAppState, saveAppState } from './storage';

const THEME_META_COLORS: Record<ThemePreference, string> = {
  warm_light: '#F7F0E1',
  sepia: '#EFE5D1',
  night: '#171512',
};

interface AppStoreContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
  getSessionCommemorations: (limitOverride?: number) => CommemorationCard[];
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, loadAppState);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = state.preferences.theme;
    root.dataset.fontSize = state.preferences.fontSize;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_META_COLORS[state.preferences.theme]);
    }

    void syncNativeStatusBar(state.preferences.theme);
  }, [state.preferences.theme, state.preferences.fontSize]);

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
      dispatch,
      getSessionCommemorations,
    }),
    [state, getSessionCommemorations],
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
