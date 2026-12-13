import type { CommunionPrepLevel, ConfessionDraft } from './communion';
import type { AkathistId } from './soul';
import type {
  Language,
  LiturgicalSeason,
  PrayerMode,
  ReadingStyle,
  SilenceDurationSec,
  TimerPrayerConfig,
} from './prayer';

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
  /** Число карточек в блоке ходатайства (обычно 3–5). */
  cardsPerSession: number;
  includePinnedFirst: boolean;
  enabledCategories: CommemorationCategory[];
}

export type FontSizePreference = 'sm' | 'md' | 'lg' | 'xl';

export type ThemePreference = 'warm_light' | 'sepia' | 'night';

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
  language: Language;
  prayerMode: PrayerMode;
  readingStyle: ReadingStyle;
  timerConfig: TimerPrayerConfig;
  openingSilenceSec: SilenceDurationSec;
  closingSilenceSec: SilenceDurationSec;
  showPastoralRemarks: boolean;
  showBreathFormatting: boolean;
  highlightCslGlossaryWords: boolean;
  fontSize: FontSizePreference;
  theme: ThemePreference;
  liturgicalContextOverride: LiturgicalSeason | 'auto';
  communionPrepLevel: CommunionPrepLevel;
  hasCompletedOnboarding: boolean;
  reminders: ReminderPreferences;
}

export type PersonalNoteKind =
  | 'own_words'
  | 'scripture_reflection'
  | 'offering_state'
  | 'general';

export interface PersonalNote {
  id: string;
  kind: PersonalNoteKind;
  content: string;
  stateTags?: string[];
  scriptureRef?: string;
  createdAt: string;
  updatedAt: string;
}

/** Корневое состояние приложения, сохраняемое в localStorage. */
export interface AppState {
  version: number;
  preferences: UserPreferences;
  commemorations: CommemorationCard[];
  commemorationSettings: CommemorationRotationSettings;
  confessionDraft: ConfessionDraft;
  notes: PersonalNote[];
  favoritePsalmIds: string[];
  favoriteEverydayPrayerIds: string[];
  akathistPositions: Partial<Record<AkathistId, number>>;
  communionCheckedItemIds: string[];
  communionPrayerCircleIndex: number;
  communionCanonOffset: number;
  completedLadderStepIds: string[];
}
