import type {
  LocalizedString,
  PastoralRemark,
  PrayerMode,
  PrayerStanza,
} from './prayer';

/** Теги душевных состояний для Псалтири (по свт. Афанасию Великому + «Когда тяжело»). */
export type SoulStateTag =
  | 'when_hard'
  | 'anxiety_and_fear'
  | 'grief_and_loss'
  | 'loneliness'
  | 'exhaustion'
  | 'repentance'
  | 'gratitude'
  | 'trust_and_hope'
  | 'protection_and_peace'
  | 'seeking_meaning';

/** Псалом с тегами состояний и заметкой свт. Афанасия Великого. */
export interface PsalmEntry {
  id: string;
  /** Номер псалма по Септуагинте (церковная традиция). */
  numberLxx: number;
  /** Номер в масоретском тексте / синодальных скобках, если отличается. */
  numberMasoretic?: number;
  title: LocalizedString;
  soulStates: SoulStateTag[];
  athanasiusNote?: string;
  /** Исторический контекст псалма («Что здесь происходит»). */
  historicalContext?: string;
  translationCredit?: string;
  stanzas: PrayerStanza[];
  introRemark?: PastoralRemark;
  recommendedModes?: PrayerMode[];
}

/** Два избранных акафиста раздела «Для души». */
export type AkathistId = 'glory_to_god_for_all' | 'savior_not_made_by_hands';

export type AkathistSectionKind = 'kontakion' | 'ikos' | 'closing_prayer';

export interface AkathistSection {
  number: number;
  kind: AkathistSectionKind;
  heading: LocalizedString;
  stanzas: PrayerStanza[];
  refrain?: LocalizedString;
}

export interface Akathist {
  id: AkathistId;
  title: LocalizedString;
  subtitle?: string;
  authorOrOrigin?: string;
  introRemark?: PastoralRemark;
  sections: AkathistSection[];
  estimatedMinutes: number;
}

/** Группы повседневных и кризисных молитв. */
export type EverydayPrayerGroup = 'crisis_arrows' | 'daily_sanctification';

export interface EverydayPrayer {
  id: string;
  group: EverydayPrayerGroup;
  situation: string;
  title: LocalizedString;
  stanzas: PrayerStanza[];
  remark?: PastoralRemark;
  tags?: SoulStateTag[];
}
