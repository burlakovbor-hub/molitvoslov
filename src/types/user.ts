import type { CommunionPrepLevel, ConfessionDraft } from './communion';
import type { AkathistId } from './soul';
import type {
  LiturgicalSeason,
  PrayerMode,
  ReadingStyle,
  SilenceDurationSec,
  TimerPrayerConfig,
} from './prayer';

/** Основные разделы Помянника: о здравии (живые) и о упокоении (усопшие). */
export type CommemorationGroup = 'living' | 'departed';

/** Режим поминания во время молитвы: глубоко о нескольких или помянуть всех. */
export type CommemorationMode = 'all' | 'focused';

/** Категории Умного помянника. */
export type CommemorationCategory =
  | 'loved_ones'
  | 'sick'
  | 'departed'
  | 'offenders'
  | 'church';

/** Карточка человека или прошения в Умном помяннике. */
export interface CommemorationCard {
  id: string;
  name: string;
  category: CommemorationCategory;
  note?: string;
  pinned?: boolean;
  isArchived?: boolean;
  createdAt: string;
  lastPrayedAt: string | null;
  /** Внутренний счётчик справедливости для мягкой ротации (не геймификация). */
  prayedCount: number;
  /** Отметка благодарности, если просьба разрешилась или получен ответ. */
  answeredAt?: string | null;
  gratitudeNote?: string;
}

export interface CommemorationRotationSettings {
  /** Режим показа в молитве: несколько имён с ротацией или весь список целиком. */
  commemorationMode: CommemorationMode;
  /** Число карточек в блоке ходатайства в режиме 'focused' (обычно 3–5). */
  cardsPerSession: number;
  includePinnedFirst: boolean;
  enabledCategories: CommemorationCategory[];
}

export type FontSizePreference = 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

export type ResolvedTheme = 'warm_light' | 'sepia' | 'night';

export type ThemePreference = 'auto' | ResolvedTheme;

export type PrayerViewModePreference = 'steps' | 'scroll';

export type ReminderSlotId = 'morning' | 'hour3' | 'hour6' | 'hour9' | 'evening';

export interface ReminderSlotSetting {
  enabled: boolean;
  /** Локальное время в формате HH:MM. */
  time: string;
}

export interface ReminderPreferences {
  enabled: boolean;
  morning: ReminderSlotSetting;
  hour3: ReminderSlotSetting;
  hour6: ReminderSlotSetting;
  hour9: ReminderSlotSetting;
  evening: ReminderSlotSetting;
}

export interface UserPreferences {
  prayerMode: PrayerMode;
  readingStyle: ReadingStyle;
  prayerViewMode: PrayerViewModePreference;
  timerConfig: TimerPrayerConfig;
  openingSilenceSec: SilenceDurationSec;
  closingSilenceSec: SilenceDurationSec;
  silenceBellEnabled: boolean;
  dndDuringPrayer: boolean;
  showPastoralRemarks: boolean;
  showBreathFormatting: boolean;
  fontSize: FontSizePreference;
  theme: ThemePreference;
  liturgicalContextOverride: LiturgicalSeason | 'auto';
  communionPrepLevel: CommunionPrepLevel;
  hasCompletedOnboarding: boolean;
  guideSeen: boolean;
  reminders: ReminderPreferences;
}

/** Корневое состояние приложения, сохраняемое в localStorage. */
export interface AppState {
  version: number;
  preferences: UserPreferences;
  commemorations: CommemorationCard[];
  commemorationSettings: CommemorationRotationSettings;
  confessionDraft: ConfessionDraft;
  favoritePsalmIds: string[];
  favoritePrayerIds: string[];
  favoriteEverydayPrayerIds: string[];
  akathistPositions: Partial<Record<AkathistId, number>>;
  completedLadderStepIds: string[];
}
