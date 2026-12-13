import type { LocalizedString, PastoralRemark, PrayerStanza } from './prayer';

/**
 * Два спокойных ритма подготовки ко Святому Причащению:
 * - quiet_encounter — «Тихая встреча» (~10 мин)
 * - deep_encounter — «Глубокая встреча» (~20 мин)
 */
export type CommunionPrepLevel = 'quiet_encounter' | 'deep_encounter';

export interface CommunionEncounterGospel {
  id: string;
  shortLabel: string;
  title: string;
  reference: string;
  bookTitle: string;
  beforeChaliceNote: string;
  stanzas: PrayerStanza[];
}

export interface CommunionPsalmRef {
  psalmId: string;
  note?: string;
}

/** Ритм подготовки ко Причастию как живой Встречи. */
export interface CommunionPrepRule {
  level: CommunionPrepLevel;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  pastoralNote: PastoralRemark;
  psalmHint: string;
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

/** Вкладка благодарственных молитв после Святого Причащения. */
export interface CommunionThanksgiving {
  id: string;
  title: LocalizedString;
  introRemark?: PastoralRemark;
  prayerIds: string[];
  estimatedMinutes: {
    min: number;
    max: number;
  };
}
