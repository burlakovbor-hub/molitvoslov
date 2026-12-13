import type { BilingualString, PastoralRemark, PrayerStanza } from './prayer';

/**
 * Уровень подготовки ко Причастию:
 * - short_frequent — краткий (без канонов, 4 молитвы из круга + Пс. 22)
 * - full_meaningful — полный (без канонов, 9 молитв из круга + Пс. 22, 23, 115)
 * - extended_with_canons — основательный с одним чередующимся Каноном ко Святому Причащению
 */
export type CommunionPrepLevel =
  | 'short_frequent'
  | 'full_meaningful'
  | 'extended_with_canons';

export type CanonId = 'communion_main' | 'communion_alt';

export interface CanonOde {
  odeNumber: 1 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  heading: BilingualString;
  irmos: PrayerStanza;
  refrain: BilingualString;
  troparia: PrayerStanza[];
  afterOde?: {
    heading: BilingualString;
    stanzas: PrayerStanza[];
  };
}

export interface CommunionCanon {
  id: CanonId;
  title: BilingualString;
  subtitle: string;
  toneLabel: BilingualString;
  authorOrOrigin: string;
  introRemark?: PastoralRemark;
  odes: CanonOde[];
  kontakion: PrayerStanza;
  ikos: PrayerStanza;
  closingPrayer?: PrayerStanza;
  estimatedMinutes: number;
}

export interface CommunionPrayerCircle {
  index: number;
  title: string;
  theme: string;
  shortPrayerIds: string[];
  fullPrayerIds: string[];
}

export interface CommunionPsalmRef {
  psalmId: string;
  verseRange?: [number, number];
  note?: string;
}

/** Правило ко Причастию: каноны (на 3-м уровне) + Псалтирь + Последование (молитвы). */
export interface CommunionPrepRule {
  level: CommunionPrepLevel;
  title: string;
  subtitle: string;
  whoIsItFor: string;
  estimatedMinutes: {
    min: number;
    max: number;
  };
  pastoralNote: PastoralRemark;
  openingQuoteId: string;
  canonIds?: CanonId[];
  psalmRefs: CommunionPsalmRef[];
  prayerIds: string[];
}

export type ConfessionTopicCategory =
  | 'god_and_prayer'
  | 'neighbors_and_love'
  | 'self_and_honesty'
  | 'work_and_world'
  | 'wounds_and_struggles';

/** Вопрос помощника к исповеди для честного испытания совести. */
export interface ConfessionQuestion {
  id: string;
  category: ConfessionTopicCategory;
  question: string;
  gentleHint?: string;
}

export interface ConfessionDraftItem {
  id: string;
  text: string;
  questionId?: string;
  createdAt: string;
}

/** Локальный черновик к исповеди (удаляется в 1 клик). */
export interface ConfessionDraft {
  items: ConfessionDraftItem[];
  freeNotes: string;
  updatedAt: string | null;
}

/** Вкладка благодарственных молитв по Святом Причащении. */
export interface CommunionThanksgiving {
  id: string;
  title: BilingualString;
  introRemark?: PastoralRemark;
  prayerIds: string[];
  estimatedMinutes: {
    min: number;
    max: number;
  };
}
