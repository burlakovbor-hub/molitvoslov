export type LiturgyLanguageMode = 'csl' | 'ru' | 'parallel';

export type LiturgicalRole =
  | 'priest'
  | 'deacon'
  | 'choir'
  | 'silent_prayer'
  | 'rubric';

export type LiturgyPart = 'proskomedia' | 'catechumens' | 'faithful';

export interface LiturgicalLine {
  id: string;
  role: LiturgicalRole;
  /** Заголовок для тайной молитвы или особой ремарки. */
  label?: string;
  /** Канонический церковнославянский текст (гражданский шрифт с ударениями U+0301). */
  csl: string;
  /** Ясный русский перевод (Public Domain, на основе дореволюционных переводов). */
  ru: string;
}

export interface LiturgySection {
  id: string;
  part: LiturgyPart;
  title: string;
  /** Короткое название для оглавления «Где сейчас служба?». */
  shortTitle: string;
  /** Узнаваемый возглас или песнопение, по которому легко найти момент в храме. */
  anchorHint: string;
  /** Историко-литургическое пояснение в традиции Х. Матеоса и Р. Тафта. */
  contextNote: string;
  lines: LiturgicalLine[];
  /** Идентификаторы терминов из liturgyGlossary.ts для чипов внизу раздела. */
  glossaryIds?: string[];
  /** Живые мосты с остальным Молитвенником. */
  specialWidget?: 'daily_readings' | 'thanksgiving_bridge';
}

export interface LiturgyGlossaryEntry {
  id: string;
  /** Название термина для заголовка карточки и чипа. */
  term: string;
  /** Написание на ЦСЯ с ударениями (если уместно). */
  cslForm?: string;
  /** Короткий смысл в 2–6 словах. */
  shortMeaning: string;
  /** Ясное историко-литургическое или языковое пояснение. */
  explanation: string;
  /** Варианты написания без ударений (в нижнем регистре) для интерактивной подсветки в тексте. */
  matchPatterns: string[];
}
