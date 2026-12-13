import type { Language, PatristicCommentary, ScriptureTestament } from './prayer';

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
  cslTitle: string;
}

export interface VerseRange {
  chapter: number;
  from: number;
  to: number;
}

export interface BibleBookJson {
  bookId: NewTestamentBookId;
  lang?: Language;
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
    cslTitle: 'От Матфе́я свято́е Благовествова́ние',
  },
  mk: {
    id: 'mk',
    testament: 'gospel',
    shortRu: 'Мк.',
    ruTitle: 'Евангелие от Марка',
    cslTitle: 'От Ма́рка свято́е Благовествова́ние',
  },
  lk: {
    id: 'lk',
    testament: 'gospel',
    shortRu: 'Лк.',
    ruTitle: 'Евангелие от Луки',
    cslTitle: 'От Луки́ свято́е Благовествова́ние',
  },
  jn: {
    id: 'jn',
    testament: 'gospel',
    shortRu: 'Ин.',
    ruTitle: 'Евангелие от Иоанна',
    cslTitle: 'От Иоа́нна свято́е Благовествова́ние',
  },
  acts: {
    id: 'acts',
    testament: 'apostle',
    shortRu: 'Деян.',
    ruTitle: 'Деяния святых апостолов',
    cslTitle: 'Дея́ния святы́х апо́стол',
  },
  jas: {
    id: 'jas',
    testament: 'apostle',
    shortRu: 'Иак.',
    ruTitle: 'Послание Иакова',
    cslTitle: 'Собо́рное посла́ние свята́го апо́стола Иа́кова',
  },
  '1pet': {
    id: '1pet',
    testament: 'apostle',
    shortRu: '1 Пет.',
    ruTitle: '1-е послание Петра',
    cslTitle: 'Пе́рвое собо́рное посла́ние свята́го апо́стола Петра́',
  },
  '2pet': {
    id: '2pet',
    testament: 'apostle',
    shortRu: '2 Пет.',
    ruTitle: '2-е послание Петра',
    cslTitle: 'Второ́е собо́рное посла́ние свята́го апо́стола Петра́',
  },
  '1jn': {
    id: '1jn',
    testament: 'apostle',
    shortRu: '1 Ин.',
    ruTitle: '1-е послание Иоанна',
    cslTitle: 'Пе́рвое собо́рное посла́ние свята́го апо́стола Иоа́нна',
  },
  '2jn': {
    id: '2jn',
    testament: 'apostle',
    shortRu: '2 Ин.',
    ruTitle: '2-е послание Иоанна',
    cslTitle: 'Второ́е собо́рное посла́ние свята́го апо́стола Иоа́нна',
  },
  '3jn': {
    id: '3jn',
    testament: 'apostle',
    shortRu: '3 Ин.',
    ruTitle: '3-е послание Иоанна',
    cslTitle: 'Тре́тие собо́рное посла́ние свята́го апо́стола Иоа́нна',
  },
  jude: {
    id: 'jude',
    testament: 'apostle',
    shortRu: 'Иуд.',
    ruTitle: 'Послание Иуды',
    cslTitle: 'Собо́рное посла́ние свята́го апо́стола Иу́ды',
  },
  rom: {
    id: 'rom',
    testament: 'apostle',
    shortRu: 'Рим.',
    ruTitle: 'Послание к Римлянам',
    cslTitle: 'К Ри́мляном посла́ние свята́го апо́стола Па́вла',
  },
  '1cor': {
    id: '1cor',
    testament: 'apostle',
    shortRu: '1 Кор.',
    ruTitle: '1-е послание к Коринфянам',
    cslTitle: 'К Кори́нфяном пе́рвое посла́ние свята́го апо́стола Па́вла',
  },
  '2cor': {
    id: '2cor',
    testament: 'apostle',
    shortRu: '2 Кор.',
    ruTitle: '2-е послание к Коринфянам',
    cslTitle: 'К Кори́нфяном второ́е посла́ние свята́го апо́стола Па́вла',
  },
  gal: {
    id: 'gal',
    testament: 'apostle',
    shortRu: 'Гал.',
    ruTitle: 'Послание к Галатам',
    cslTitle: 'К Гала́том посла́ние свята́го апо́стола Па́вла',
  },
  eph: {
    id: 'eph',
    testament: 'apostle',
    shortRu: 'Еф.',
    ruTitle: 'Послание к Ефесянам',
    cslTitle: 'К Ефе́сеом посла́ние свята́го апо́стола Па́вла',
  },
  phil: {
    id: 'phil',
    testament: 'apostle',
    shortRu: 'Флп.',
    ruTitle: 'Послание к Филиппийцам',
    cslTitle: 'К Филиппи́сием посла́ние свята́го апо́стола Па́вла',
  },
  col: {
    id: 'col',
    testament: 'apostle',
    shortRu: 'Кол.',
    ruTitle: 'Послание к Колоссянам',
    cslTitle: 'К Коласса́ем посла́ние свята́го апо́стола Па́вла',
  },
  '1thess': {
    id: '1thess',
    testament: 'apostle',
    shortRu: '1 Фес.',
    ruTitle: '1-е послание к Фессалоникийцам',
    cslTitle: 'К Солу́няном пе́рвое посла́ние свята́го апо́стола Па́вла',
  },
  '2thess': {
    id: '2thess',
    testament: 'apostle',
    shortRu: '2 Фес.',
    ruTitle: '2-е послание к Фессалоникийцам',
    cslTitle: 'К Солу́няном второ́е посла́ние свята́го апо́стола Па́вла',
  },
  '1tim': {
    id: '1tim',
    testament: 'apostle',
    shortRu: '1 Тим.',
    ruTitle: '1-е послание к Тимофею',
    cslTitle: 'К Тимофе́ю пе́рвое посла́ние свята́го апо́стола Па́вла',
  },
  '2tim': {
    id: '2tim',
    testament: 'apostle',
    shortRu: '2 Тим.',
    ruTitle: '2-е послание к Тимофею',
    cslTitle: 'К Тимофе́ю второ́е посла́ние свята́го апо́стола Па́вла',
  },
  titus: {
    id: 'titus',
    testament: 'apostle',
    shortRu: 'Тит.',
    ruTitle: 'Послание к Титу',
    cslTitle: 'К Ти́ту посла́ние свята́го апо́стола Па́вла',
  },
  phlm: {
    id: 'phlm',
    testament: 'apostle',
    shortRu: 'Флм.',
    ruTitle: 'Послание к Филимону',
    cslTitle: 'К Филимо́ну посла́ние свята́го апо́стола Па́вла',
  },
  heb: {
    id: 'heb',
    testament: 'apostle',
    shortRu: 'Евр.',
    ruTitle: 'Послание к Евреям',
    cslTitle: 'Ко Евре́ем посла́ние свята́го апо́стола Па́вла',
  },
  rev: {
    id: 'rev',
    testament: 'apostle',
    shortRu: 'Откр.',
    ruTitle: 'Откровение Иоанна Богослова (Апокалипсис)',
    cslTitle: 'Апока́липсис свята́го Иоа́нна Богосло́ва',
  },
};
