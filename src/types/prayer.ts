/** Русская строка молитвенного заголовка или припева. */
export interface LocalizedString {
  ru: string;
}

/**
 * Текст молитвы или стиха на русском языке, разбитый на смысловые строки «по дыханию».
 * Каждый элемент массива — отдельная дыхательная / смысловая строка.
 */
export interface BreathText {
  ru: string[];
}

export type PastoralRemarkTone =
  | 'honesty'
  | 'breath'
  | 'posture'
  | 'comfort'
  | 'meaning';

/** Мягкая пастырская ремарка-подсказка в духе митр. Антония Сурожского. */
export interface PastoralRemark {
  id: string;
  placement: 'before' | 'inline' | 'after';
  text: string;
  author?: string;
  tone?: PastoralRemarkTone;
}

export type StanzaKind =
  | 'prayer'
  | 'verse'
  | 'refrain'
  | 'troparion'
  | 'kontakion'
  | 'ikos'
  | 'doxology'
  | 'litany';

/** Смысловая строфа молитвы, псалма или Писания. */
export interface PrayerStanza {
  id?: string;
  verseNumber?: number | string;
  kind?: StanzaKind;
  lines: BreathText;
  remark?: PastoralRemark;
}

/**
 * Пять режимов суточной молитвы — мера по силам и внутреннему состоянию,
 * без геймификации, серий без пропусков и штрафов.
 */
export type PrayerMode =
  | 'no_strength'
  | 'hard_times'
  | 'first_steps'
  | 'living_rhythm'
  | 'deep_rhythm';

/** Длительность тишины на входе или выходе (в секундах). */
export type SilenceDurationSec = 0 | 30 | 60 | 120;

/** Метаданные и пастырское описание режима молитвы. */
export interface PrayerModeMeta {
  id: PrayerMode;
  label: string;
  shortDescription: string;
  whenToChoose: string;
  durationMinutes: {
    min: number;
    max: number;
  };
  includesHours: boolean;
  includesScripture: boolean;
  includesIntercession: boolean;
  intercessionCardRange: {
    min: number;
    max: number;
  };
  defaultOpeningSilenceSec: SilenceDurationSec;
  defaultClosingSilenceSec: SilenceDurationSec;
  supportsCrisisOffering: boolean;
}

export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type HourNumber = 3 | 6 | 9;

/** Суточные слоты правила: утро, краткие Часы (3-й, 6-й, 9-й) и вечер. */
export type DailySlot = 'morning' | 'hour_3' | 'hour_6' | 'hour_9' | 'evening';

/** Литургический контекст для сменяемости и учёта воскресений/постов. */
export type LiturgicalSeason =
  | 'ordinary'
  | 'sunday'
  | 'fast'
  | 'great_lent'
  | 'bright_week'
  | 'feast';

/** Шаги внутреннего порядка молитвенного потока (Prayer Flow). */
export type PrayerFlowStepType =
  | 'opening_quote'
  | 'opening_silence'
  | 'act_of_offering'
  | 'prayers_and_psalms'
  | 'daily_scripture'
  | 'intercession'
  | 'own_words'
  | 'closing_silence';

/** Способ прохождения правила: по тексту или по таймеру (метод свт. Феофана Затворника). */
export type ReadingStyle = 'by_rule' | 'by_timer';

export interface TimerPrayerConfig {
  targetMinutes: number;
  gentleBellOnEnd: boolean;
  showRemainingTime: boolean;
  allowFinishCurrentPrayer: boolean;
}

export type PrayerCategory =
  | 'opening'
  | 'morning'
  | 'evening'
  | 'hour_3'
  | 'hour_6'
  | 'hour_9'
  | 'crisis'
  | 'communion_prep'
  | 'communion_thanksgiving'
  | 'everyday_arrow'
  | 'everyday_sanctification'
  | 'seasonal';

/** Отдельная молитва в приложении. */
export interface PrayerItem {
  id: string;
  title: LocalizedString;
  author?: string;
  category: PrayerCategory;
  modes?: PrayerMode[];
  stanzas: PrayerStanza[];
  introRemark?: PastoralRemark;
  outroRemark?: PastoralRemark;
  /** Исторический контекст библейской песни или молитвы («Что здесь происходит»). */
  historicalContext?: string;
  estimatedSeconds?: number;
  sourceNote?: string;
}

/** Входная цитата-камертон святого отца. */
export interface PatristicQuote {
  id: string;
  text: string;
  author: string;
  source?: string;
  modes: PrayerMode[];
  slots?: DailySlot[];
  tags?: string[];
}

/**
 * Подсказка для честного «акта предложения» своего состояния перед Богом
 * (по Ф. Василюку и митр. Антонию Сурожскому).
 */
export interface OfferingPrompt {
  id: string;
  modes: PrayerMode[];
  title: string;
  guidance: string;
  quickStates: string[];
  closingWords: string;
}

export type ScriptureTestament = 'gospel' | 'apostle';

export type CommentaryFocus = 'moral' | 'historical' | 'both';

export interface PatristicCommentary {
  author: string;
  focus: CommentaryFocus;
  text: string;
}

/** Ежедневное чтение Писания по церковным зачалам с контекстом и толкованиями. */
export interface DailyScripture {
  id: string;
  testament: ScriptureTestament;
  zachalo: string;
  calendarLabel: string;
  book?: string;
  dayOfWeek?: DayOfWeek;
  reference: string;
  title?: string;
  stanzas: PrayerStanza[];
  historicalContext?: string;
  patristicCommentaries: PatristicCommentary[];
  silenceQuestion?: string;
  contextNote?: string;
  isTextPending?: boolean;
}

export type SessionTextRef =
  | {
      kind: 'prayer';
      prayerId: string;
    }
  | {
      kind: 'psalm';
      psalmId: string;
      verseRange?: [number, number];
    };

/** Состав одной молитвенной сессии для выбранного режима, дня и слота. */
export interface DailySessionPlan {
  id: string;
  mode: PrayerMode;
  slot: DailySlot;
  dayOfWeek: DayOfWeek | 'any';
  seasonOverride?: LiturgicalSeason;
  openingQuoteId: string;
  offeringPromptId?: string;
  items: SessionTextRef[];
  scriptureReadingId?: string;
  steps: PrayerFlowStepType[];
}

/** Семидневный суточный цикл с учётом воскресений и постов. */
export interface WeeklyCycleCatalog {
  mode: PrayerMode;
  days: Record<DayOfWeek, Partial<Record<DailySlot, DailySessionPlan>>>;
  seasonOverrides?: Partial<Record<LiturgicalSeason, DailySessionPlan[]>>;
}
