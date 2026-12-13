import type { PatristicCommentary, ScriptureTestament } from './prayer';

export type NewTestamentBookId =
  | 'mt'
  | 'mk'
  | 'lk'
  | 'jn'
  | 'acts'
  | 'jas'
  | '1pet'
  | '2pet'
  | '1jn'
  | '2jn'
  | '3jn'
  | 'jude'
  | 'rom'
  | '1cor'
  | '2cor'
  | 'gal'
  | 'eph'
  | 'phil'
  | 'col'
  | '1thess'
  | '2thess'
  | '1tim'
  | '2tim'
  | 'titus'
  | 'phlm'
  | 'heb'
  | 'rev';

export interface NewTestamentBookMeta {
  id: NewTestamentBookId;
  testament: ScriptureTestament;
  shortRu: string;
  ruTitle: string;
}

export interface VerseRange {
  chapter: number;
  from: number;
  to: number;
}

export interface BibleBookJson {
  bookId: NewTestamentBookId;
  lang?: string;
  title: string;
  chapters: Record<string, Record<string, string>>;
}

export interface LectionaryReadingRef {
  zachaloId: string;
  testament: ScriptureTestament;
  bookId: NewTestamentBookId;
  zachalo: string;
  reference: string;
  title?: string;
  ranges: VerseRange[];
  builtinScriptureId?: string;
}

export interface LectionaryCommentaryEntry {
  zachaloId: string;
  historicalContext: string;
  patristicCommentaries: PatristicCommentary[];
  silenceQuestion?: string;
}

export const NT_BOOK_META: Record<NewTestamentBookId, NewTestamentBookMeta> = {
  mt: {
    id: 'mt',
    testament: 'gospel',
    shortRu: 'Мф.',
    ruTitle: 'Евангелие от Матфея',
  },
  mk: {
    id: 'mk',
    testament: 'gospel',
    shortRu: 'Мк.',
    ruTitle: 'Евангелие от Марка',
  },
  lk: {
    id: 'lk',
    testament: 'gospel',
    shortRu: 'Лк.',
    ruTitle: 'Евангелие от Луки',
  },
  jn: {
    id: 'jn',
    testament: 'gospel',
    shortRu: 'Ин.',
    ruTitle: 'Евангелие от Иоанна',
  },
  acts: {
    id: 'acts',
    testament: 'apostle',
    shortRu: 'Деян.',
    ruTitle: 'Деяния святых апостолов',
  },
  jas: {
    id: 'jas',
    testament: 'apostle',
    shortRu: 'Иак.',
    ruTitle: 'Послание Иакова',
  },
  '1pet': {
    id: '1pet',
    testament: 'apostle',
    shortRu: '1 Пет.',
    ruTitle: '1-е послание Петра',
  },
  '2pet': {
    id: '2pet',
    testament: 'apostle',
    shortRu: '2 Пет.',
    ruTitle: '2-е послание Петра',
  },
  '1jn': {
    id: '1jn',
    testament: 'apostle',
    shortRu: '1 Ин.',
    ruTitle: '1-е послание Иоанна',
  },
  '2jn': {
    id: '2jn',
    testament: 'apostle',
    shortRu: '2 Ин.',
    ruTitle: '2-е послание Иоанна',
  },
  '3jn': {
    id: '3jn',
    testament: 'apostle',
    shortRu: '3 Ин.',
    ruTitle: '3-е послание Иоанна',
  },
  jude: {
    id: 'jude',
    testament: 'apostle',
    shortRu: 'Иуд.',
    ruTitle: 'Послание Иуды',
  },
  rom: {
    id: 'rom',
    testament: 'apostle',
    shortRu: 'Рим.',
    ruTitle: 'Послание к Римлянам',
  },
  '1cor': {
    id: '1cor',
    testament: 'apostle',
    shortRu: '1 Кор.',
    ruTitle: '1-е послание к Коринфянам',
  },
  '2cor': {
    id: '2cor',
    testament: 'apostle',
    shortRu: '2 Кор.',
    ruTitle: '2-е послание к Коринфянам',
  },
  gal: {
    id: 'gal',
    testament: 'apostle',
    shortRu: 'Гал.',
    ruTitle: 'Послание к Галатам',
  },
  eph: {
    id: 'eph',
    testament: 'apostle',
    shortRu: 'Еф.',
    ruTitle: 'Послание к Ефесянам',
  },
  phil: {
    id: 'phil',
    testament: 'apostle',
    shortRu: 'Флп.',
    ruTitle: 'Послание к Филиппийцам',
  },
  col: {
    id: 'col',
    testament: 'apostle',
    shortRu: 'Кол.',
    ruTitle: 'Послание к Колоссянам',
  },
  '1thess': {
    id: '1thess',
    testament: 'apostle',
    shortRu: '1 Фес.',
    ruTitle: '1-е послание к Фессалоникийцам',
  },
  '2thess': {
    id: '2thess',
    testament: 'apostle',
    shortRu: '2 Фес.',
    ruTitle: '2-е послание к Фессалоникийцам',
  },
  '1tim': {
    id: '1tim',
    testament: 'apostle',
    shortRu: '1 Тим.',
    ruTitle: '1-е послание к Тимофею',
  },
  '2tim': {
    id: '2tim',
    testament: 'apostle',
    shortRu: '2 Тим.',
    ruTitle: '2-е послание к Тимофею',
  },
  titus: {
    id: 'titus',
    testament: 'apostle',
    shortRu: 'Тит.',
    ruTitle: 'Послание к Титу',
  },
  phlm: {
    id: 'phlm',
    testament: 'apostle',
    shortRu: 'Флм.',
    ruTitle: 'Послание к Филимону',
  },
  heb: {
    id: 'heb',
    testament: 'apostle',
    shortRu: 'Евр.',
    ruTitle: 'Послание к Евреям',
  },
  rev: {
    id: 'rev',
    testament: 'apostle',
    shortRu: 'Откр.',
    ruTitle: 'Откровение Иоанна Богослова (Апокалипсис)',
  },
};
