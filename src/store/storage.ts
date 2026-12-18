import type {
  AppState,
  CommemorationCard,
  CommemorationCategory,
  CommemorationMode,
  CommunionPrepLevel,
  UserPreferences,
} from '../types';
import { APP_STATE_VERSION, DEFAULT_APP_STATE, STORAGE_KEY } from './defaults';

const VALID_COMMEMORATION_CATEGORIES = new Set<CommemorationCategory>([
  'loved_ones',
  'sick',
  'departed',
  'offenders',
  'church',
]);

function normalizeCommemorationMode(raw: unknown): CommemorationMode {
  return raw === 'all' || raw === 'focused' ? raw : 'focused';
}

const VALID_FONT_SIZES = new Set<UserPreferences['fontSize']>([
  'sm',
  'md',
  'lg',
  'xl',
  'xxl',
]);

const VALID_THEMES = new Set<UserPreferences['theme']>([
  'auto',
  'warm_light',
  'sepia',
  'night',
]);

function migrateCommemorations(raw: unknown): CommemorationCard[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_APP_STATE.commemorations;
  }

  return raw
    .filter((item): item is Record<string, unknown> => isRecord(item))
    .map((item, idx) => {
      const rawCat = item.category;
      const category: CommemorationCategory =
        typeof rawCat === 'string' &&
        VALID_COMMEMORATION_CATEGORIES.has(rawCat as CommemorationCategory)
          ? (rawCat as CommemorationCategory)
          : 'loved_ones';

      return {
        id:
          typeof item.id === 'string' && item.id.trim().length > 0
            ? item.id
            : `comm-migrated-${idx}`,
        name: typeof item.name === 'string' ? item.name : '',
        category,
        note: typeof item.note === 'string' ? item.note : undefined,
        pinned: Boolean(item.pinned),
        isArchived: Boolean(item.isArchived),
        createdAt:
          typeof item.createdAt === 'string'
            ? item.createdAt
            : new Date().toISOString(),
        lastPrayedAt:
          typeof item.lastPrayedAt === 'string' ? item.lastPrayedAt : null,
        prayedCount:
          typeof item.prayedCount === 'number' && Number.isFinite(item.prayedCount)
            ? item.prayedCount
            : 0,
        answeredAt:
          typeof item.answeredAt === 'string' ? item.answeredAt : null,
        gratitudeNote:
          typeof item.gratitudeNote === 'string' ? item.gratitudeNote : undefined,
      };
    })
    .filter((card) => card.name.trim().length > 0);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeCommunionPrepLevel(raw: unknown): CommunionPrepLevel {
  if (raw === 'quiet_encounter' || raw === 'deep_encounter') {
    return raw;
  }
  if (raw === 'full_meaningful' || raw === 'extended_with_canons') {
    return 'deep_encounter';
  }
  return 'quiet_encounter';
}

/**
 * Безопасно восстанавливает и нормализует состояние приложения из произвольного объекта,
 * мягко мигрируя устаревшие поля к актуальной схеме.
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
  const defaultPrefs = DEFAULT_APP_STATE.preferences;
  const defaultReminders = defaultPrefs.reminders;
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

  const storedVersion = typeof parsed.version === 'number' ? parsed.version : 1;
  const rawOpeningSilence =
    typeof preferencesRaw.openingSilenceSec === 'number'
      ? preferencesRaw.openingSilenceSec
      : defaultPrefs.openingSilenceSec;
  const migratedOpeningSilence =
    rawOpeningSilence === 10 || (storedVersion < 4 && rawOpeningSilence === 30)
      ? 60
      : rawOpeningSilence === 0 ||
          rawOpeningSilence === 30 ||
          rawOpeningSilence === 60 ||
          rawOpeningSilence === 120
        ? rawOpeningSilence
        : defaultPrefs.openingSilenceSec;

  const rawClosingSilence =
    typeof preferencesRaw.closingSilenceSec === 'number'
      ? preferencesRaw.closingSilenceSec
      : defaultPrefs.closingSilenceSec;
  const migratedClosingSilence =
    rawClosingSilence === 0 ||
    rawClosingSilence === 30 ||
    rawClosingSilence === 60 ||
    rawClosingSilence === 120
      ? rawClosingSilence
      : defaultPrefs.closingSilenceSec;

  const preferences: UserPreferences = {
    prayerMode:
      typeof preferencesRaw.prayerMode === 'string'
        ? (preferencesRaw.prayerMode as UserPreferences['prayerMode'])
        : defaultPrefs.prayerMode,
    readingStyle:
      preferencesRaw.readingStyle === 'by_rule' ||
      preferencesRaw.readingStyle === 'by_timer'
        ? preferencesRaw.readingStyle
        : defaultPrefs.readingStyle,
    prayerViewMode:
      preferencesRaw.prayerViewMode === 'steps' ||
      preferencesRaw.prayerViewMode === 'scroll'
        ? preferencesRaw.prayerViewMode
        : defaultPrefs.prayerViewMode,
    timerConfig: {
      ...defaultPrefs.timerConfig,
      ...timerRaw,
    },
    openingSilenceSec: migratedOpeningSilence as UserPreferences['openingSilenceSec'],
    closingSilenceSec: migratedClosingSilence as UserPreferences['closingSilenceSec'],
    silenceBellEnabled:
      typeof preferencesRaw.silenceBellEnabled === 'boolean'
        ? preferencesRaw.silenceBellEnabled
        : defaultPrefs.silenceBellEnabled,
    dndDuringPrayer:
      typeof preferencesRaw.dndDuringPrayer === 'boolean'
        ? preferencesRaw.dndDuringPrayer
        : defaultPrefs.dndDuringPrayer,
    showPastoralRemarks:
      typeof preferencesRaw.showPastoralRemarks === 'boolean'
        ? preferencesRaw.showPastoralRemarks
        : defaultPrefs.showPastoralRemarks,
    showBreathFormatting:
      typeof preferencesRaw.showBreathFormatting === 'boolean'
        ? preferencesRaw.showBreathFormatting
        : defaultPrefs.showBreathFormatting,
    fontSize:
      typeof preferencesRaw.fontSize === 'string' &&
      VALID_FONT_SIZES.has(preferencesRaw.fontSize as UserPreferences['fontSize'])
        ? (preferencesRaw.fontSize as UserPreferences['fontSize'])
        : defaultPrefs.fontSize,
    theme:
      typeof preferencesRaw.theme === 'string' &&
      VALID_THEMES.has(preferencesRaw.theme as UserPreferences['theme'])
        ? (preferencesRaw.theme as UserPreferences['theme'])
        : defaultPrefs.theme,
    // Церковный календарь всегда работает автоматически (ручной выбор убран в v1.4.6)
    liturgicalContextOverride: 'auto',
    communionPrepLevel: normalizeCommunionPrepLevel(
      preferencesRaw.communionPrepLevel,
    ),
    hasCompletedOnboarding:
      typeof preferencesRaw.hasCompletedOnboarding === 'boolean'
        ? preferencesRaw.hasCompletedOnboarding
        : defaultPrefs.hasCompletedOnboarding,
    guideSeen:
      typeof preferencesRaw.guideSeen === 'boolean'
        ? preferencesRaw.guideSeen
        : defaultPrefs.guideSeen,
    reminders: {
      enabled:
        typeof remindersRaw.enabled === 'boolean'
          ? remindersRaw.enabled
          : defaultReminders.enabled,
      morning: mergeSlot('morning'),
      hour3: mergeSlot('hour3'),
      hour6: mergeSlot('hour6'),
      hour9: mergeSlot('hour9'),
      evening: mergeSlot('evening'),
    },
  };

  return {
    version: APP_STATE_VERSION,
    preferences,
    commemorations: migrateCommemorations(parsed.commemorations),
    commemorationSettings: {
      ...DEFAULT_APP_STATE.commemorationSettings,
      ...commSettingsRaw,
      commemorationMode: normalizeCommemorationMode(
        commSettingsRaw.commemorationMode,
      ),
    },
    confessionDraft: {
      ...DEFAULT_APP_STATE.confessionDraft,
      ...confessionRaw,
    },
    favoritePsalmIds: Array.isArray(parsed.favoritePsalmIds)
      ? parsed.favoritePsalmIds
      : DEFAULT_APP_STATE.favoritePsalmIds,
    favoritePrayerIds: Array.isArray(parsed.favoritePrayerIds)
      ? parsed.favoritePrayerIds
      : DEFAULT_APP_STATE.favoritePrayerIds,
    favoriteEverydayPrayerIds: Array.isArray(parsed.favoriteEverydayPrayerIds)
      ? parsed.favoriteEverydayPrayerIds
      : DEFAULT_APP_STATE.favoriteEverydayPrayerIds,
    akathistPositions: isRecord(parsed.akathistPositions)
      ? (parsed.akathistPositions as AppState['akathistPositions'])
      : DEFAULT_APP_STATE.akathistPositions,
    completedLadderStepIds: Array.isArray(parsed.completedLadderStepIds)
      ? parsed.completedLadderStepIds
      : DEFAULT_APP_STATE.completedLadderStepIds,
  };
}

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
  app: 'molitvennik';
  backupVersion: 2;
  exportedAt: string;
  state: AppState;
}

export function serializeAppBackup(state: AppState): string {
  const payload: AppBackupPayload = {
    app: 'molitvennik',
    backupVersion: 2,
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
      };
    }
  | {
      ok: false;
      error: string;
    };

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
      parsed.app !== 'molitvennik' &&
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
    'confessionDraft' in candidateState;

  if (!hasRecognizedFields) {
    return {
      ok: false,
      error: 'В файле не найдены данные Молитвенника (настройки, помянник или черновик).',
    };
  }

  const state = hydrateAppState(candidateState);
  return {
    ok: true,
    state,
    summary: {
      commemorationsCount: state.commemorations.length,
    },
  };
}

export function downloadAppBackup(state: AppState): string | null {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return null;
  }

  const now = new Date();
  const dateStamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const filename = `molitvennik-backup-${dateStamp}.json`;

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
