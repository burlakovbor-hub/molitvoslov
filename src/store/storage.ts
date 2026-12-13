import type { AppState } from '../types';
import { APP_STATE_VERSION, DEFAULT_APP_STATE, STORAGE_KEY } from './defaults';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Безопасно восстанавливает и нормализует состояние приложения из произвольного объекта,
 * объединяя его с дефолтами, чтобы старые версии/бэкапы не ломали новые поля.
 */
export function hydrateAppState(parsed: unknown): AppState {
  if (!isRecord(parsed)) {
    return DEFAULT_APP_STATE;
  }

  const preferencesRaw = isRecord(parsed.preferences) ? parsed.preferences : {};
  const timerRaw = isRecord(preferencesRaw.timerConfig)
    ? preferencesRaw.timerConfig
    : {};
  const remindersRaw = isRecord(preferencesRaw.reminders)
    ? preferencesRaw.reminders
    : {};
  const defaultReminders = DEFAULT_APP_STATE.preferences.reminders;
  const mergeSlot = (
    slot: 'morning' | 'hour3' | 'hour6' | 'hour9' | 'evening',
  ) => ({
    ...defaultReminders[slot],
    ...(isRecord(remindersRaw[slot]) ? remindersRaw[slot] : {}),
  });
  const commSettingsRaw = isRecord(parsed.commemorationSettings)
    ? parsed.commemorationSettings
    : {};
  const confessionRaw = isRecord(parsed.confessionDraft)
    ? parsed.confessionDraft
    : {};

  return {
    version: APP_STATE_VERSION,
    preferences: {
      ...DEFAULT_APP_STATE.preferences,
      ...preferencesRaw,
      timerConfig: {
        ...DEFAULT_APP_STATE.preferences.timerConfig,
        ...timerRaw,
      },
      reminders: {
        ...defaultReminders,
        ...remindersRaw,
        morning: mergeSlot('morning'),
        hour3: mergeSlot('hour3'),
        hour6: mergeSlot('hour6'),
        hour9: mergeSlot('hour9'),
        evening: mergeSlot('evening'),
      },
    },
    commemorations: Array.isArray(parsed.commemorations)
      ? parsed.commemorations
      : DEFAULT_APP_STATE.commemorations,
    commemorationSettings: {
      ...DEFAULT_APP_STATE.commemorationSettings,
      ...commSettingsRaw,
    },
    confessionDraft: {
      ...DEFAULT_APP_STATE.confessionDraft,
      ...confessionRaw,
    },
    notes: Array.isArray(parsed.notes) ? parsed.notes : DEFAULT_APP_STATE.notes,
    favoritePsalmIds: Array.isArray(parsed.favoritePsalmIds)
      ? parsed.favoritePsalmIds
      : DEFAULT_APP_STATE.favoritePsalmIds,
    favoriteEverydayPrayerIds: Array.isArray(parsed.favoriteEverydayPrayerIds)
      ? parsed.favoriteEverydayPrayerIds
      : DEFAULT_APP_STATE.favoriteEverydayPrayerIds,
    akathistPositions: isRecord(parsed.akathistPositions)
      ? (parsed.akathistPositions as AppState['akathistPositions'])
      : DEFAULT_APP_STATE.akathistPositions,
    communionCheckedItemIds: Array.isArray(parsed.communionCheckedItemIds)
      ? parsed.communionCheckedItemIds
      : DEFAULT_APP_STATE.communionCheckedItemIds,
    communionPrayerCircleIndex:
      typeof parsed.communionPrayerCircleIndex === 'number' &&
      Number.isInteger(parsed.communionPrayerCircleIndex) &&
      parsed.communionPrayerCircleIndex >= 0
        ? parsed.communionPrayerCircleIndex
        : DEFAULT_APP_STATE.communionPrayerCircleIndex,
    communionCanonOffset:
      typeof parsed.communionCanonOffset === 'number' &&
      Number.isInteger(parsed.communionCanonOffset) &&
      parsed.communionCanonOffset >= 0
        ? parsed.communionCanonOffset
        : DEFAULT_APP_STATE.communionCanonOffset,
    completedLadderStepIds: Array.isArray(parsed.completedLadderStepIds)
      ? parsed.completedLadderStepIds
      : DEFAULT_APP_STATE.completedLadderStepIds,
  };
}

/**
 * Безопасно читает состояние из localStorage и объединяет его с дефолтами,
 * чтобы новые поля схемы не ломали сохранённые данные пользователя.
 */
export function loadAppState(): AppState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_APP_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_APP_STATE;
    }
    const parsed: unknown = JSON.parse(raw);
    return hydrateAppState(parsed);
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Тихо игнорируем переполнение или запрет записи в приватном режиме браузера
  }
}

export function clearAppState(): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Игнорируем недоступность localStorage
  }
}

export interface AppBackupPayload {
  app: 'molitvoslov-nastavnik';
  backupVersion: 1;
  exportedAt: string;
  state: AppState;
}

export function serializeAppBackup(state: AppState): string {
  const payload: AppBackupPayload = {
    app: 'molitvoslov-nastavnik',
    backupVersion: 1,
    exportedAt: new Date().toISOString(),
    state,
  };
  return JSON.stringify(payload, null, 2);
}

export type ParseBackupResult =
  | {
      ok: true;
      state: AppState;
      summary: {
        commemorationsCount: number;
        notesCount: number;
      };
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Проверяет и восстанавливает резервную копию из JSON (поддерживает обёртку AppBackupPayload и прямой AppState).
 */
export function parseAppBackup(rawJson: string): ParseBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error: 'Файл повреждён или не является корректным JSON.',
    };
  }

  if (!isRecord(parsed)) {
    return {
      ok: false,
      error: 'Некорректная структура файла резервной копии.',
    };
  }

  let candidateState: unknown = parsed;
  if ('state' in parsed && isRecord(parsed.state)) {
    if (
      'app' in parsed &&
      parsed.app !== undefined &&
      parsed.app !== 'molitvoslov-nastavnik'
    ) {
      return {
        ok: false,
        error: 'Этот файл создан другим приложением.',
      };
    }
    candidateState = parsed.state;
  }

  if (!isRecord(candidateState)) {
    return {
      ok: false,
      error: 'В файле отсутствует состояние приложения.',
    };
  }

  const hasRecognizedFields =
    'preferences' in candidateState ||
    'commemorations' in candidateState ||
    'notes' in candidateState ||
    'confessionDraft' in candidateState;

  if (!hasRecognizedFields) {
    return {
      ok: false,
      error: 'В файле не найдены данные молитвослова (настройки, помянник или заметки).',
    };
  }

  const state = hydrateAppState(candidateState);
  return {
    ok: true,
    state,
    summary: {
      commemorationsCount: state.commemorations.length,
      notesCount: state.notes.length,
    },
  };
}

export function downloadAppBackup(state: AppState): string | null {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return null;
  }

  const now = new Date();
  const dateStamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const filename = `molitvoslov-backup-${dateStamp}.json`;

  const blob = new Blob([serializeAppBackup(state)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
