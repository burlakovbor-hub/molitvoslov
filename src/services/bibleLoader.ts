import {
  NT_BOOK_META,
  type BibleBookJson,
  type DailyScripture,
  type LectionaryReadingRef,
  type NewTestamentBookId,
  type PrayerStanza,
  type VerseRange,
} from '../types';
import { DAILY_SCRIPTURES, SCRIPTURE_BY_ID } from '../data/scripture';
import {
  getScriptureContextByRef,
  normalizeScriptureRef,
} from '../data/scriptureContext';
import { getReadingsForDate } from '../data/yearReadings';

const BUILTIN_BY_NORMALIZED_REF: Record<string, DailyScripture> =
  Object.fromEntries(
    DAILY_SCRIPTURES.map((item) => [normalizeScriptureRef(item.reference), item]),
  );

const bookCache = new Map<NewTestamentBookId, BibleBookJson | null>();
const inflightRequests = new Map<NewTestamentBookId, Promise<BibleBookJson | null>>();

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
 * Асинхронно загружает русскую книгу Нового Завета из `public/data/bible/ru/{bookId}.json`
 * с кешированием в памяти и безопасной обработкой ошибок.
 */
export async function loadBibleBook(
  bookId: NewTestamentBookId,
): Promise<BibleBookJson | null> {
  if (bookCache.has(bookId)) {
    return bookCache.get(bookId) ?? null;
  }

  const existingPromise = inflightRequests.get(bookId);
  if (existingPromise) {
    return existingPromise;
  }

  const baseUrl = import.meta.env.BASE_URL ?? '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const url = `${normalizedBase}data/bible/ru/${bookId}.json`;

  const promise = (async (): Promise<BibleBookJson | null> => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        bookCache.set(bookId, null);
        return null;
      }
      const data: unknown = await response.json();
      if (!isValidBookJson(data)) {
        bookCache.set(bookId, null);
        return null;
      }
      bookCache.set(bookId, data);
      return data;
    } catch {
      bookCache.set(bookId, null);
      return null;
    } finally {
      inflightRequests.delete(bookId);
    }
  })();

  inflightRequests.set(bookId, promise);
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
 * Вырезает точные диапазоны стихов из загруженной русской JSON-книги и собирает PrayerStanza[].
 */
export function extractVersesAsStanzas(
  ruBook: BibleBookJson | null,
  ranges: VerseRange[],
  idPrefix: string,
): PrayerStanza[] {
  if (!ruBook) return [];
  const stanzas: PrayerStanza[] = [];

  for (const range of ranges) {
    const chKey = String(range.chapter);
    const ruChapter = ruBook.chapters[chKey];
    if (!ruChapter) {
      continue;
    }

    for (let verse = range.from; verse <= range.to; verse += 1) {
      const vKey = String(verse);
      const ruText = ruChapter[vKey]?.trim();
      if (!ruText) {
        continue;
      }

      stanzas.push({
        id: `${idPrefix}-${range.chapter}-${verse}`,
        verseNumber: verse,
        kind: 'verse',
        lines: {
          ru: splitVerseIntoBreathLines(ruText),
        },
      });
    }
  }

  return stanzas;
}

function findBuiltinScripture(
  readingRef: LectionaryReadingRef,
): DailyScripture | undefined {
  if (
    readingRef.builtinScriptureId &&
    SCRIPTURE_BY_ID[readingRef.builtinScriptureId]
  ) {
    return SCRIPTURE_BY_ID[readingRef.builtinScriptureId];
  }
  return BUILTIN_BY_NORMALIZED_REF[normalizeScriptureRef(readingRef.reference)];
}

function buildResolvedScripture(
  readingRef: LectionaryReadingRef,
  calendarLabel: string,
  bookTitle: string,
  stanzas: PrayerStanza[],
  isTextPending: boolean,
  contextNote?: string,
): DailyScripture {
  const ctx = getScriptureContextByRef(readingRef.reference);

  return {
    id: readingRef.zachaloId,
    testament: readingRef.testament,
    zachalo: readingRef.zachalo,
    calendarLabel,
    book: bookTitle,
    reference: readingRef.reference,
    title: readingRef.title,
    isTextPending,
    stanzas,
    historicalContext: ctx?.historicalContext ?? '',
    patristicCommentaries: ctx?.patristicCommentaries ?? [],
    silenceQuestion: ctx?.silenceQuestion,
    contextNote,
  };
}

function buildLoadingPlaceholderScripture(
  readingRef: LectionaryReadingRef,
  calendarLabel: string,
  contextNote?: string,
): DailyScripture {
  const meta = NT_BOOK_META[readingRef.bookId];
  return buildResolvedScripture(
    readingRef,
    calendarLabel,
    meta.ruTitle,
    [
      {
        id: `${readingRef.zachaloId}-loading`,
        kind: 'prayer',
        lines: {
          ru: [`Открываем чтение: ${meta.ruTitle} (${readingRef.reference})…`],
        },
      },
    ],
    true,
    contextNote,
  );
}

export function resolveReadingRefSync(
  readingRef: LectionaryReadingRef,
  calendarLabel: string,
  contextNote?: string,
): DailyScripture {
  const builtin = findBuiltinScripture(readingRef);
  if (builtin) {
    const ctx = getScriptureContextByRef(readingRef.reference);
    return {
      ...builtin,
      title: readingRef.title ?? builtin.title,
      zachalo: readingRef.zachalo || builtin.zachalo,
      calendarLabel,
      contextNote: contextNote ?? builtin.contextNote,
      historicalContext:
        ctx?.historicalContext || builtin.historicalContext || '',
      patristicCommentaries:
        ctx && ctx.patristicCommentaries.length > 0
          ? ctx.patristicCommentaries
          : builtin.patristicCommentaries,
      silenceQuestion: ctx?.silenceQuestion ?? builtin.silenceQuestion,
    };
  }

  const cachedBook = bookCache.get(readingRef.bookId) ?? null;
  if (cachedBook) {
    const stanzas = extractVersesAsStanzas(
      cachedBook,
      readingRef.ranges,
      readingRef.zachaloId,
    );
    if (stanzas.length > 0) {
      const meta = NT_BOOK_META[readingRef.bookId];
      return buildResolvedScripture(
        readingRef,
        calendarLabel,
        cachedBook.title || meta.ruTitle,
        stanzas,
        false,
        contextNote,
      );
    }
  }

  return buildLoadingPlaceholderScripture(readingRef, calendarLabel, contextNote);
}

export async function resolveReadingRefAsync(
  readingRef: LectionaryReadingRef,
  calendarLabel: string,
  contextNote?: string,
): Promise<DailyScripture> {
  const builtin = findBuiltinScripture(readingRef);
  if (builtin) {
    return resolveReadingRefSync(readingRef, calendarLabel, contextNote);
  }

  const ruBook = await loadBibleBook(readingRef.bookId);
  if (ruBook) {
    const stanzas = extractVersesAsStanzas(
      ruBook,
      readingRef.ranges,
      readingRef.zachaloId,
    );
    if (stanzas.length > 0) {
      const meta = NT_BOOK_META[readingRef.bookId];
      return buildResolvedScripture(
        readingRef,
        calendarLabel,
        ruBook.title || meta.ruTitle,
        stanzas,
        false,
        contextNote,
      );
    }
  }

  return buildLoadingPlaceholderScripture(readingRef, calendarLabel, contextNote);
}

export function resolveReadingsForDateSync(date: Date = new Date()): {
  gospel: DailyScripture;
  apostle: DailyScripture;
} {
  const lookup = getReadingsForDate(date);
  const label = lookup.dayInfo.readingNote
    ? `${lookup.dayInfo.liturgicalTitle} · ${lookup.dayInfo.readingNote}`
    : lookup.dayInfo.liturgicalTitle;

  return {
    gospel: resolveReadingRefSync(
      lookup.gospel,
      label,
      lookup.dayInfo.readingNote,
    ),
    apostle: resolveReadingRefSync(
      lookup.apostle,
      label,
      lookup.dayInfo.readingNote,
    ),
  };
}

export async function resolveReadingsForDateAsync(date: Date = new Date()): Promise<{
  gospel: DailyScripture;
  apostle: DailyScripture;
}> {
  const lookup = getReadingsForDate(date);
  const label = lookup.dayInfo.readingNote
    ? `${lookup.dayInfo.liturgicalTitle} · ${lookup.dayInfo.readingNote}`
    : lookup.dayInfo.liturgicalTitle;

  const [gospel, apostle] = await Promise.all([
    resolveReadingRefAsync(lookup.gospel, label, lookup.dayInfo.readingNote),
    resolveReadingRefAsync(lookup.apostle, label, lookup.dayInfo.readingNote),
  ]);
  return { gospel, apostle };
}
