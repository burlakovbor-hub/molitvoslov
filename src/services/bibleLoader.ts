import {
  NT_BOOK_META,
  type BibleBookJson,
  type DailyScripture,
  type Language,
  type LectionaryReadingRef,
  type NewTestamentBookId,
  type PrayerStanza,
  type VerseRange,
} from '../types';
import { DAILY_SCRIPTURES, SCRIPTURE_BY_ID } from '../data/scripture';
import { getCommentaryForZachalo } from '../data/lectionary/commentaries';
import { getReadingsForDate } from '../data/lectionary/yearReadings';

const BUILTIN_BY_REFERENCE: Record<string, DailyScripture> = Object.fromEntries(
  DAILY_SCRIPTURES.map((item) => [item.reference, item]),
);

const bookCache = new Map<string, BibleBookJson | null>();
const inflightRequests = new Map<string, Promise<BibleBookJson | null>>();

function isValidBookJson(value: unknown): value is BibleBookJson {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<BibleBookJson>;
  return (
    typeof candidate.bookId === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.chapters === 'object' &&
    candidate.chapters !== null
  );
}

/**
 * Асинхронно загружает книгу Нового Завета из `public/data/bible/{lang}/{bookId}.json`
 * с кешированием в памяти и безопасной обработкой отсутствующих файлов.
 */
export async function loadBibleBook(
  lang: Language,
  bookId: NewTestamentBookId,
): Promise<BibleBookJson | null> {
  const cacheKey = `${lang}:${bookId}`;
  if (bookCache.has(cacheKey)) {
    return bookCache.get(cacheKey) ?? null;
  }

  const existingPromise = inflightRequests.get(cacheKey);
  if (existingPromise) {
    return existingPromise;
  }

  const baseUrl = import.meta.env.BASE_URL ?? '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const url = `${normalizedBase}data/bible/${lang}/${bookId}.json`;

  const promise = (async (): Promise<BibleBookJson | null> => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        bookCache.set(cacheKey, null);
        return null;
      }
      const data: unknown = await response.json();
      if (!isValidBookJson(data)) {
        bookCache.set(cacheKey, null);
        return null;
      }
      bookCache.set(cacheKey, data);
      return data;
    } catch {
      bookCache.set(cacheKey, null);
      return null;
    } finally {
      inflightRequests.delete(cacheKey);
    }
  })();

  inflightRequests.set(cacheKey, promise);
  return promise;
}

function splitVerseIntoBreathLines(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.length <= 72) return [trimmed];
  const parts = trimmed
    .split(/(?<=[;:.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [trimmed];
}

/**
 * Вырезает точные диапазоны стихов из загруженных JSON-книг и собирает PrayerStanza[].
 * Аккуратно обрабатывает сдвиги или объединения стихов в границах главы.
 */
export function extractVersesAsStanzas(
  ruBook: BibleBookJson | null,
  cslBook: BibleBookJson | null,
  ranges: VerseRange[],
  idPrefix: string,
): PrayerStanza[] {
  const stanzas: PrayerStanza[] = [];

  for (const range of ranges) {
    const chKey = String(range.chapter);
    const ruChapter = ruBook?.chapters[chKey];
    const cslChapter = cslBook?.chapters[chKey];

    if (!ruChapter && !cslChapter) {
      continue;
    }

    const availableNums = Array.from(
      new Set([
        ...Object.keys(ruChapter ?? {}).map(Number),
        ...Object.keys(cslChapter ?? {}).map(Number),
      ]),
    )
      .filter((n) => Number.isFinite(n))
      .sort((a, b) => a - b);

    const maxVerseInChapter =
      availableNums.length > 0 ? availableNums[availableNums.length - 1] : range.to;
    const boundedFrom = Math.max(1, range.from);
    const boundedTo = Math.min(range.to, maxVerseInChapter);

    const rangeStanzas: PrayerStanza[] = [];
    for (let verse = boundedFrom; verse <= boundedTo; verse += 1) {
      const vKey = String(verse);
      const ruText = ruChapter?.[vKey]?.trim();
      const cslText = cslChapter?.[vKey]?.trim();

      if (!ruText && !cslText) {
        continue;
      }

      rangeStanzas.push({
        id: `${idPrefix}-${range.chapter}-${verse}`,
        verseNumber: verse,
        kind: 'verse',
        lines: {
          ru: splitVerseIntoBreathLines(ruText ?? cslText ?? ''),
          csl: splitVerseIntoBreathLines(cslText ?? ruText ?? ''),
        },
      });
    }

    // Фолбэк на случай нестандартной нумерации/сдвига в источнике
    if (rangeStanzas.length === 0 && availableNums.length > 0) {
      const fallbackNums = availableNums.filter(
        (n) => n >= boundedFrom - 1 && n <= range.to + 1,
      );
      const targetNums =
        fallbackNums.length > 0 ? fallbackNums : availableNums.slice(0, 5);
      for (const verse of targetNums) {
        const vKey = String(verse);
        const ruText = ruChapter?.[vKey]?.trim();
        const cslText = cslChapter?.[vKey]?.trim();
        if (!ruText && !cslText) continue;
        rangeStanzas.push({
          id: `${idPrefix}-${range.chapter}-${verse}`,
          verseNumber: verse,
          kind: 'verse',
          lines: {
            ru: splitVerseIntoBreathLines(ruText ?? cslText ?? ''),
            csl: splitVerseIntoBreathLines(cslText ?? ruText ?? ''),
          },
        });
      }
    }

    stanzas.push(...rangeStanzas);
  }

  return stanzas;
}

function findBuiltinScripture(
  readingRef: LectionaryReadingRef,
): DailyScripture | undefined {
  if (readingRef.builtinScriptureId && SCRIPTURE_BY_ID[readingRef.builtinScriptureId]) {
    return SCRIPTURE_BY_ID[readingRef.builtinScriptureId];
  }
  return BUILTIN_BY_REFERENCE[readingRef.reference];
}

function buildPendingFallbackScripture(
  readingRef: LectionaryReadingRef,
  calendarLabel: string,
): DailyScripture {
  const meta = NT_BOOK_META[readingRef.bookId];
  const commentary = getCommentaryForZachalo(readingRef.zachaloId);

  return {
    id: readingRef.zachaloId,
    testament: readingRef.testament,
    zachalo: readingRef.zachalo,
    calendarLabel,
    book: meta.ruTitle,
    reference: readingRef.reference,
    title: readingRef.title,
    isTextPending: true,
    stanzas: [
      {
        id: `${readingRef.zachaloId}-pending`,
        kind: 'prayer',
        lines: {
          ru: [
            `Чтение дня: ${meta.ruTitle}, ${readingRef.reference} (${readingRef.zachalo}).`,
            `Полный текст книги «${meta.shortRu}» ещё не загружен в папку public/data/bible/ru/${readingRef.bookId}.json.`,
            'Пока файл не добавлен, этот отрывок можно открыть в бумажном Евангелии или Апостоле, а ниже прочитать подготовленный контекст.',
          ],
          csl: [
            `Чте́ние дне: ${meta.cslTitle}, ${readingRef.reference} (${readingRef.zachalo}).`,
            `По́лный текст кни́ги (${readingRef.bookId}.json) еще́ не доба́влен в па́пку public/data/bible/csl/.`,
            'Отры́вок мо́жно проче́сти по печа́тному Ева́нгелию или Апо́столу.',
          ],
        },
      },
    ],
    historicalContext: commentary?.historicalContext ?? '',
    patristicCommentaries: commentary?.patristicCommentaries ?? [],
    silenceQuestion: commentary?.silenceQuestion,
  };
}

/**
 * Синхронно собирает DailyScripture: использует встроенную базу из `scripture.ts`,
 * а при её отсутствии возвращает аккуратную карточку со ссылкой и комментарием.
 */
export function resolveReadingRefSync(
  readingRef: LectionaryReadingRef,
  calendarLabel: string,
): DailyScripture {
  const builtin = findBuiltinScripture(readingRef);
  if (builtin) {
    const commentary = getCommentaryForZachalo(readingRef.zachaloId);
    return {
      ...builtin,
      calendarLabel,
      historicalContext:
        builtin.historicalContext || commentary?.historicalContext || '',
      patristicCommentaries:
        builtin.patristicCommentaries.length > 0
          ? builtin.patristicCommentaries
          : (commentary?.patristicCommentaries ?? []),
      silenceQuestion: builtin.silenceQuestion ?? commentary?.silenceQuestion,
    };
  }

  return buildPendingFallbackScripture(readingRef, calendarLabel);
}

/**
 * Асинхронно собирает DailyScripture: сначала проверяет встроенные зачала,
 * затем пытается загрузить JSON-книги Нового Завета из `public/data/bible/`.
 */
export async function resolveReadingRefAsync(
  readingRef: LectionaryReadingRef,
  calendarLabel: string,
): Promise<DailyScripture> {
  const builtin = findBuiltinScripture(readingRef);
  if (builtin) {
    return resolveReadingRefSync(readingRef, calendarLabel);
  }

  const [ruBook, cslBook] = await Promise.all([
    loadBibleBook('ru', readingRef.bookId),
    loadBibleBook('csl', readingRef.bookId),
  ]);

  if (ruBook || cslBook) {
    const stanzas = extractVersesAsStanzas(
      ruBook,
      cslBook,
      readingRef.ranges,
      readingRef.zachaloId,
    );
    if (stanzas.length > 0) {
      const meta = NT_BOOK_META[readingRef.bookId];
      const commentary = getCommentaryForZachalo(readingRef.zachaloId);
      return {
        id: readingRef.zachaloId,
        testament: readingRef.testament,
        zachalo: readingRef.zachalo,
        calendarLabel,
        book: ruBook?.title || meta.ruTitle,
        reference: readingRef.reference,
        title: readingRef.title,
        isTextPending: false,
        stanzas,
        historicalContext: commentary?.historicalContext ?? '',
        patristicCommentaries: commentary?.patristicCommentaries ?? [],
        silenceQuestion: commentary?.silenceQuestion,
      };
    }
  }

  return buildPendingFallbackScripture(readingRef, calendarLabel);
}

export function resolveReadingsForDateSync(date: Date = new Date()): {
  gospel: DailyScripture;
  apostle: DailyScripture;
} {
  const lookup = getReadingsForDate(date);
  return {
    gospel: resolveReadingRefSync(lookup.gospel, lookup.dayInfo.liturgicalTitle),
    apostle: resolveReadingRefSync(lookup.apostle, lookup.dayInfo.liturgicalTitle),
  };
}

export async function resolveReadingsForDateAsync(date: Date = new Date()): Promise<{
  gospel: DailyScripture;
  apostle: DailyScripture;
}> {
  const lookup = getReadingsForDate(date);
  const [gospel, apostle] = await Promise.all([
    resolveReadingRefAsync(lookup.gospel, lookup.dayInfo.liturgicalTitle),
    resolveReadingRefAsync(lookup.apostle, lookup.dayInfo.liturgicalTitle),
  ]);
  return { gospel, apostle };
}
