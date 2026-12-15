import {
  NT_BOOK_META,
  type LectionaryReadingRef,
  type NewTestamentBookId,
  type VerseRange,
} from '../../types';

/**
 * Точное число стихов в каждой главе всех 27 книг Нового Завета
 * по локальным русским файлам `public/data/bible/ru/*.json` (Синодальный перевод).
 */
export const SYNODAL_CHAPTER_MAX_VERSES: Record<
  NewTestamentBookId,
  readonly number[]
> = {
  mt: [25, 23, 17, 25, 48, 34, 29, 34, 38, 42, 30, 50, 58, 36, 39, 28, 27, 35, 30, 34, 46, 46, 39, 51, 46, 75, 66, 20],
  mk: [45, 28, 35, 41, 43, 56, 37, 38, 50, 52, 33, 44, 37, 72, 47, 20],
  lk: [80, 52, 38, 44, 39, 49, 50, 56, 62, 42, 54, 59, 35, 35, 32, 31, 37, 43, 48, 47, 38, 71, 56, 53],
  jn: [51, 25, 36, 54, 47, 71, 53, 59, 41, 42, 57, 50, 38, 31, 27, 33, 26, 40, 42, 31, 25],
  acts: [26, 47, 26, 37, 42, 15, 60, 40, 43, 48, 30, 25, 52, 28, 41, 40, 34, 28, 40, 38, 40, 30, 35, 27, 27, 32, 44, 31],
  jas: [27, 26, 18, 17, 20],
  '1pet': [25, 25, 22, 19, 14],
  '2pet': [21, 22, 18],
  '1jn': [10, 29, 24, 21, 21],
  '2jn': [13],
  '3jn': [15],
  jude: [25],
  rom: [32, 29, 31, 25, 21, 23, 25, 39, 33, 21, 36, 21, 14, 26, 33, 24],
  '1cor': [31, 16, 23, 21, 13, 20, 40, 13, 27, 33, 34, 31, 13, 40, 58, 24],
  '2cor': [24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 32, 21, 13],
  gal: [24, 21, 29, 31, 26, 18],
  eph: [23, 22, 21, 32, 33, 24],
  phil: [30, 30, 21, 23],
  col: [29, 23, 25, 18],
  '1thess': [10, 20, 13, 18, 28],
  '2thess': [12, 17, 18],
  '1tim': [20, 15, 16, 16, 25, 21],
  '2tim': [18, 26, 17, 22],
  titus: [16, 15, 15],
  phlm: [25],
  heb: [14, 18, 19, 16, 14, 20, 28, 13, 28, 39, 40, 29, 25],
  rev: [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 17, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21],
};

const RU_BOOK_PREFIX_MAP: Array<[string, NewTestamentBookId]> = [
  ['1 кор', '1cor'],
  ['2 кор', '2cor'],
  ['1 фес', '1thess'],
  ['2 фес', '2thess'],
  ['1 сол', '1thess'],
  ['2 сол', '2thess'],
  ['1 тим', '1tim'],
  ['2 тим', '2tim'],
  ['1 пет', '1pet'],
  ['2 пет', '2pet'],
  ['1 ин', '1jn'],
  ['2 ин', '2jn'],
  ['3 ин', '3jn'],
  ['деян', 'acts'],
  ['рим', 'rom'],
  ['гал', 'gal'],
  ['еф', 'eph'],
  ['флп', 'phil'],
  ['кол', 'col'],
  ['тит', 'titus'],
  ['флм', 'phlm'],
  ['евр', 'heb'],
  ['иак', 'jas'],
  ['иуд', 'jude'],
  ['откр', 'rev'],
  ['мф', 'mt'],
  ['мк', 'mk'],
  ['лк', 'lk'],
  ['ин', 'jn'],
];

/**
 * Нормализует строку библейской ссылки (`ref`) к единому каноническому ключу
 * (например, `"Лк. 10:38–42; 11:27–28"` -> `"лк. 10:38-42; 11:27-28"`),
 * не зависящему от вида тире, пробелов или регистра.
 */
export function normalizeScriptureRef(rawRef: string): string {
  const cleaned = rawRef
    .replace(/\u00a0/g, ' ')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s*:\s*/g, ':')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s*;\s*/g, '; ')
    .replace(/\s*,\s*/g, ', ')
    .toLowerCase();

  // Приводим сокращение книги к каноническому виду с точкой (например "1 кор. ")
  for (const [prefix, bookId] of RU_BOOK_PREFIX_MAP) {
    if (
      cleaned.startsWith(`${prefix}. `) ||
      cleaned.startsWith(`${prefix} `)
    ) {
      const rest = cleaned
        .slice(prefix.length)
        .replace(/^\.\s*/, '')
        .trim();
      const canonicalPrefix = NT_BOOK_META[bookId].shortRu.toLowerCase();
      return `${canonicalPrefix} ${rest}`;
    }
  }

  return cleaned;
}

export interface ParsedScriptureRef {
  bookId: NewTestamentBookId;
  ranges: VerseRange[];
  normalizedKey: string;
}

/**
 * Разбирает русскую ссылку на Писание (включая составные и межглавные диапазоны,
 * например `"Мф. 10:32–33, 37–38; 19:27–30"` или `"2 Кор. 11:21–12:9"`)
 * в точный список `VerseRange[]` по границам русского Синодального текста.
 */
export function parseRussianScriptureRef(rawRef: string): ParsedScriptureRef {
  const normalizedKey = normalizeScriptureRef(rawRef);

  let matchedBookId: NewTestamentBookId | null = null;
  let body = '';

  for (const [prefix, bookId] of RU_BOOK_PREFIX_MAP) {
    const canonicalPrefix = NT_BOOK_META[bookId].shortRu.toLowerCase();
    if (normalizedKey.startsWith(`${canonicalPrefix} `)) {
      matchedBookId = bookId;
      body = normalizedKey.slice(canonicalPrefix.length).trim();
      break;
    }
    if (
      normalizedKey.startsWith(`${prefix}. `) ||
      normalizedKey.startsWith(`${prefix} `)
    ) {
      matchedBookId = bookId;
      body = normalizedKey.slice(prefix.length).replace(/^\./, '').trim();
      break;
    }
  }

  if (!matchedBookId || !body) {
    throw new Error(`Не удалось распознать книгу Писания в ссылке: "${rawRef}"`);
  }

  const chapterBounds = SYNODAL_CHAPTER_MAX_VERSES[matchedBookId];
  const ranges: VerseRange[] = [];

  const semiGroups = body.split(';').map((s) => s.trim()).filter(Boolean);
  let currentChapter = 1;

  for (const semiGroup of semiGroups) {
    const commaParts = semiGroup.split(',').map((s) => s.trim()).filter(Boolean);

    for (const part of commaParts) {
      // Случай 1: межглавный диапазон "ch1:v1-ch2:v2"
      const crossMatch = /^(\d+):(\d+)-(\d+):(\d+)$/.exec(part);
      if (crossMatch) {
        const ch1 = Number(crossMatch[1]);
        const v1 = Number(crossMatch[2]);
        const ch2 = Number(crossMatch[3]);
        const v2 = Number(crossMatch[4]);

        for (let ch = ch1; ch <= ch2; ch += 1) {
          const maxV = chapterBounds[ch - 1];
          if (!maxV) {
            throw new Error(`Глава ${ch} отсутствует в книге ${matchedBookId} ("${rawRef}")`);
          }
          const from = ch === ch1 ? v1 : 1;
          const to = ch === ch2 ? v2 : maxV;
          ranges.push({ chapter: ch, from, to });
        }
        currentChapter = ch2;
        continue;
      }

      // Случай 1б: межглавное продолжение от текущей главы "v1-ch2:v2" (напр. "Евр. 11:24–26, 32–12:2")
      const crossFromCurrentMatch = /^(\d+)-(\d+):(\d+)$/.exec(part);
      if (crossFromCurrentMatch) {
        const ch1 = currentChapter;
        const v1 = Number(crossFromCurrentMatch[1]);
        const ch2 = Number(crossFromCurrentMatch[2]);
        const v2 = Number(crossFromCurrentMatch[3]);

        for (let ch = ch1; ch <= ch2; ch += 1) {
          const maxV = chapterBounds[ch - 1];
          if (!maxV) {
            throw new Error(`Глава ${ch} отсутствует в книге ${matchedBookId} ("${rawRef}")`);
          }
          const from = ch === ch1 ? v1 : 1;
          const to = ch === ch2 ? v2 : maxV;
          ranges.push({ chapter: ch, from, to });
        }
        currentChapter = ch2;
        continue;
      }

      // Случай 2: глава и диапазон/стих "ch:v1-v2" или "ch:v1"
      const chRangeMatch = /^(\d+):(\d+)(?:-(\d+))?$/.exec(part);
      if (chRangeMatch) {
        const ch = Number(chRangeMatch[1]);
        const v1 = Number(chRangeMatch[2]);
        const v2 = chRangeMatch[3] ? Number(chRangeMatch[3]) : v1;
        currentChapter = ch;
        ranges.push({ chapter: ch, from: v1, to: v2 });
        continue;
      }

      // Случай 3: продолжение внутри текущей главы "v1-v2" или "v1"
      const vOnlyMatch = /^(\d+)(?:-(\d+))?$/.exec(part);
      if (vOnlyMatch) {
        const v1 = Number(vOnlyMatch[1]);
        const v2 = vOnlyMatch[2] ? Number(vOnlyMatch[2]) : v1;
        ranges.push({ chapter: currentChapter, from: v1, to: v2 });
        continue;
      }

      throw new Error(`Некорректный сегмент "${part}" в ссылке "${rawRef}"`);
    }
  }

  return {
    bookId: matchedBookId,
    ranges,
    normalizedKey,
  };
}

function makeSlugFromNormalizedRef(normalizedKey: string): string {
  return normalizedKey
    .replace(/[^a-zа-яё0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Конструирует строго типизированный объект богослужебного чтения `LectionaryReadingRef`
 * из канонической ссылки (`reference`), зачала (`zachalo`) и краткого заголовка (`title`).
 */
export function makeReading(
  reference: string,
  zachalo: string,
  title: string,
  builtinScriptureId?: string,
): LectionaryReadingRef {
  const parsed = parseRussianScriptureRef(reference);
  const meta = NT_BOOK_META[parsed.bookId];

  return {
    zachaloId: `${parsed.bookId}-${makeSlugFromNormalizedRef(parsed.normalizedKey)}`,
    testament: meta.testament,
    bookId: parsed.bookId,
    zachalo,
    reference,
    title,
    ranges: parsed.ranges,
    builtinScriptureId,
  };
}
