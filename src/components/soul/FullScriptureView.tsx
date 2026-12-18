import { useEffect, useMemo, useRef, useState } from 'react';
import {
  NT_BOOK_META,
  type BibleBookJson,
  type NewTestamentBookId,
} from '../../types';
import { loadBibleBook } from '../../services/bibleLoader';
import { useBackButtonHandler } from '../../services/nativeBridge';
import {
  BookOpenIcon,
  Button,
  Card,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HomeIcon,
  RubricLabel,
  SearchIcon,
  StoneDivider,
  XIcon,
} from '../ui';

interface FullScriptureViewProps {
  onGoHome?: () => void;
  onReadingStateChange?: (isReading: boolean) => void;
}

interface ScriptureBookmark {
  bookId: NewTestamentBookId;
  chapter: number;
  updatedAt: string;
}

interface BookGroup {
  id: string;
  label: string;
  sectionTag: string;
  books: Array<{
    id: NewTestamentBookId;
    chapterCount: number;
    aliases: string[];
  }>;
}

interface VerseSearchHit {
  bookId: NewTestamentBookId;
  chapter: number;
  verse: number;
  snippet: string;
}

const SCRIPTURE_BOOKMARK_KEY = 'molitvennik.scripture.bookmark.v1';

const NT_BOOK_GROUPS: BookGroup[] = [
  {
    id: 'gospels',
    label: 'Святое Евангелие',
    sectionTag: 'Святое Евангелие',
    books: [
      { id: 'mt', chapterCount: 28, aliases: ['мф', 'матф', 'матфей', 'матфея'] },
      { id: 'mk', chapterCount: 16, aliases: ['мк', 'марк', 'марка'] },
      { id: 'lk', chapterCount: 24, aliases: ['лк', 'лук', 'лука', 'луки'] },
      { id: 'jn', chapterCount: 21, aliases: ['ин', 'иоан', 'иоанн', 'иоанна'] },
    ],
  },
  {
    id: 'acts',
    label: 'Апостол · Деяния',
    sectionTag: 'Апостол',
    books: [
      { id: 'acts', chapterCount: 28, aliases: ['деян', 'деяния', 'апостолов'] },
    ],
  },
  {
    id: 'catholic',
    label: 'Апостол · Соборные послания',
    sectionTag: 'Апостол',
    books: [
      { id: 'jas', chapterCount: 5, aliases: ['иак', 'иаков', 'иакова'] },
      { id: '1pet', chapterCount: 5, aliases: ['1 пет', '1пет', '1 петр', 'петра'] },
      { id: '2pet', chapterCount: 3, aliases: ['2 пет', '2пет', '2 петр'] },
      { id: '1jn', chapterCount: 5, aliases: ['1 ин', '1ин', '1 иоан'] },
      { id: '2jn', chapterCount: 1, aliases: ['2 ин', '2ин', '2 иоан'] },
      { id: '3jn', chapterCount: 1, aliases: ['3 ин', '3ин', '3 иоан'] },
      { id: 'jude', chapterCount: 1, aliases: ['иуд', 'иуды'] },
    ],
  },
  {
    id: 'paul',
    label: 'Апостол · Послания апостола Павла',
    sectionTag: 'Апостол',
    books: [
      { id: 'rom', chapterCount: 16, aliases: ['рим', 'римлян', 'римлянам'] },
      { id: '1cor', chapterCount: 16, aliases: ['1 кор', '1кор', 'коринф'] },
      { id: '2cor', chapterCount: 13, aliases: ['2 кор', '2кор'] },
      { id: 'gal', chapterCount: 6, aliases: ['гал', 'галат', 'галатам'] },
      { id: 'eph', chapterCount: 6, aliases: ['еф', 'ефес', 'ефесянам'] },
      { id: 'phil', chapterCount: 4, aliases: ['флп', 'филип', 'филиппийцам'] },
      { id: 'col', chapterCount: 4, aliases: ['кол', 'колос', 'колоссянам'] },
      { id: '1thess', chapterCount: 5, aliases: ['1 фес', '1фес', 'фессал'] },
      { id: '2thess', chapterCount: 3, aliases: ['2 фес', '2фес'] },
      { id: '1tim', chapterCount: 6, aliases: ['1 тим', '1тим', 'тимоф'] },
      { id: '2tim', chapterCount: 4, aliases: ['2 тим', '2тим'] },
      { id: 'titus', chapterCount: 3, aliases: ['тит', 'титу'] },
      { id: 'phlm', chapterCount: 1, aliases: ['флм', 'филимон', 'филимону'] },
      { id: 'heb', chapterCount: 13, aliases: ['евр', 'евреям'] },
    ],
  },
  {
    id: 'revelation',
    label: 'Откровение Иоанна Богослова',
    sectionTag: 'Откровение',
    books: [
      { id: 'rev', chapterCount: 22, aliases: ['откр', 'апок', 'откровение', 'апокалипсис'] },
    ],
  },
];

const ORDERED_NT_BOOKS = NT_BOOK_GROUPS.flatMap((g) =>
  g.books.map((b) => ({ ...b, sectionTag: g.sectionTag })),
);

function loadScriptureBookmark(): ScriptureBookmark | null {
  try {
    const raw = window.localStorage.getItem(SCRIPTURE_BOOKMARK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ScriptureBookmark>;
    if (
      typeof parsed.bookId === 'string' &&
      parsed.bookId in NT_BOOK_META &&
      typeof parsed.chapter === 'number' &&
      parsed.chapter >= 1
    ) {
      return {
        bookId: parsed.bookId as NewTestamentBookId,
        chapter: parsed.chapter,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function saveScriptureBookmark(bookId: NewTestamentBookId, chapter: number): ScriptureBookmark {
  const next: ScriptureBookmark = {
    bookId,
    chapter,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(SCRIPTURE_BOOKMARK_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

function splitDropCap(text: string): {
  prefix: string;
  letter: string;
  rest: string;
} | null {
  const match = /^([«„"(\s]*)(\p{L})(.*)$/su.exec(text);
  if (!match) return null;
  return {
    prefix: match[1] ?? '',
    letter: match[2],
    rest: match[3] ?? '',
  };
}

function normalizeQuery(str: string): string {
  return str.toLowerCase().replace(/ё/g, 'е').replace(/\./g, ' ').replace(/\s+/g, ' ').trim();
}

function parseReferenceQuery(
  rawQuery: string,
): { bookId: NewTestamentBookId; chapter: number; verse?: number } | null {
  const cleaned = normalizeQuery(rawQuery);
  const match = /^([123]?\s*[а-я]+)\s+(\d+)(?:[:.,\s]+(\d+))?$/.exec(cleaned);
  if (!match) return null;

  const bookPart = match[1].replace(/\s+/g, ' ').trim();
  const chapter = Number.parseInt(match[2], 10);
  const verse = match[3] ? Number.parseInt(match[3], 10) : undefined;
  if (!Number.isFinite(chapter) || chapter < 1) return null;

  for (const book of ORDERED_NT_BOOKS) {
    const meta = NT_BOOK_META[book.id];
    const shortNorm = normalizeQuery(meta.shortRu);
    const titleNorm = normalizeQuery(meta.ruTitle);
    const matchesAlias =
      shortNorm === bookPart ||
      shortNorm.replace(/\s+/g, '') === bookPart.replace(/\s+/g, '') ||
      titleNorm.includes(bookPart) ||
      book.aliases.some(
        (a) =>
          a === bookPart ||
          a.replace(/\s+/g, '') === bookPart.replace(/\s+/g, '') ||
          (bookPart.length >= 2 && a.startsWith(bookPart)),
      );
    if (matchesAlias && chapter <= book.chapterCount) {
      return { bookId: book.id, chapter, verse };
    }
  }
  return null;
}

export function FullScriptureView({
  onGoHome,
  onReadingStateChange,
}: FullScriptureViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedBookId, setExpandedBookId] = useState<NewTestamentBookId | null>('jn');
  const [bookmark, setBookmark] = useState<ScriptureBookmark | null>(() =>
    loadScriptureBookmark(),
  );
  const [readerTarget, setReaderTarget] = useState<{
    bookId: NewTestamentBookId;
    chapter: number;
  } | null>(null);
  const [loadedBook, setLoadedBook] = useState<BibleBookJson | null>(null);
  const [isLoadingBook, setIsLoadingBook] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [verseHits, setVerseHits] = useState<VerseSearchHit[]>([]);
  const [isSearchingVerses, setIsSearchingVerses] = useState(false);
  const searchTokenRef = useRef(0);

  useBackButtonHandler(Boolean(readerTarget), () => setReaderTarget(null));

  useEffect(() => {
    onReadingStateChange?.(Boolean(readerTarget));
  }, [readerTarget, onReadingStateChange]);

  useEffect(() => {
    return () => {
      onReadingStateChange?.(false);
    };
  }, [onReadingStateChange]);

  useEffect(() => {
    if (!readerTarget) return;
    let cancelled = false;
    setIsLoadingBook(true);
    setLoadError(null);

    loadBibleBook(readerTarget.bookId)
      .then((book) => {
        if (cancelled) return;
        if (!book) {
          setLoadError('Не удалось открыть эту книгу Писания.');
        } else {
          setLoadedBook(book);
        }
        setIsLoadingBook(false);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Не удалось открыть эту книгу Писания.');
          setIsLoadingBook(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [readerTarget]);

  const openChapter = (bookId: NewTestamentBookId, chapter: number) => {
    setReaderTarget({ bookId, chapter });
    setBookmark(saveScriptureBookmark(bookId, chapter));
    setExpandedBookId(bookId);
    window.scrollTo({ top: 0 });
  };

  const parsedRef = useMemo(() => parseReferenceQuery(searchQuery), [searchQuery]);

  const matchingBooks = useMemo(() => {
    const q = normalizeQuery(searchQuery);
    if (!q) return null;
    return ORDERED_NT_BOOKS.filter((book) => {
      const meta = NT_BOOK_META[book.id];
      return (
        normalizeQuery(meta.ruTitle).includes(q) ||
        normalizeQuery(meta.shortRu).includes(q) ||
        book.aliases.some((a) => a.includes(q))
      );
    });
  }, [searchQuery]);

  // Поиск по тексту стихов Нового Завета (если введено слово длиной ≥ 3 символов)
  useEffect(() => {
    const q = normalizeQuery(searchQuery);
    if (q.length < 3 || parsedRef) {
      setVerseHits([]);
      setIsSearchingVerses(false);
      return;
    }

    const token = ++searchTokenRef.current;
    const timer = window.setTimeout(() => {
      setIsSearchingVerses(true);
      void (async () => {
        const hits: VerseSearchHit[] = [];
        for (const book of ORDERED_NT_BOOKS) {
          if (searchTokenRef.current !== token) return;
          const json = await loadBibleBook(book.id);
          if (!json) continue;
          const chapterKeys = Object.keys(json.chapters).sort(
            (a, b) => Number(a) - Number(b),
          );
          for (const chKey of chapterKeys) {
            const verses = json.chapters[chKey];
            const verseKeys = Object.keys(verses).sort(
              (a, b) => Number(a) - Number(b),
            );
            for (const vKey of verseKeys) {
              const text = verses[vKey];
              if (normalizeQuery(text).includes(q)) {
                hits.push({
                  bookId: book.id,
                  chapter: Number(chKey),
                  verse: Number(vKey),
                  snippet: text,
                });
                if (hits.length >= 24) break;
              }
            }
            if (hits.length >= 24) break;
          }
          if (hits.length >= 24) break;
        }
        if (searchTokenRef.current === token) {
          setVerseHits(hits);
          setIsSearchingVerses(false);
        }
      })();
    }, 260);

    return () => window.clearTimeout(timer);
  }, [searchQuery, parsedRef]);

  // =========================================================================
  // Экран чтения выбранной главы
  // =========================================================================
  if (readerTarget) {
    const meta = NT_BOOK_META[readerTarget.bookId];
    const bookEntryIndex = ORDERED_NT_BOOKS.findIndex(
      (b) => b.id === readerTarget.bookId,
    );
    const bookEntry = ORDERED_NT_BOOKS[bookEntryIndex];

    const availableChapters = loadedBook
      ? Object.keys(loadedBook.chapters)
          .map(Number)
          .filter(Number.isFinite)
          .sort((a, b) => a - b)
      : Array.from({ length: bookEntry?.chapterCount ?? 1 }, (_, i) => i + 1);

    const chapterCount = availableChapters.length || bookEntry?.chapterCount || 1;
    const chapterObj =
      loadedBook && loadedBook.bookId === readerTarget.bookId
        ? loadedBook.chapters[String(readerTarget.chapter)]
        : undefined;

    const verses = chapterObj
      ? Object.keys(chapterObj)
          .map(Number)
          .filter(Number.isFinite)
          .sort((a, b) => a - b)
          .map((n) => ({ n, text: chapterObj[String(n)] }))
      : [];

    const prevTarget =
      readerTarget.chapter > 1
        ? { bookId: readerTarget.bookId, chapter: readerTarget.chapter - 1 }
        : bookEntryIndex > 0
          ? {
              bookId: ORDERED_NT_BOOKS[bookEntryIndex - 1].id,
              chapter: ORDERED_NT_BOOKS[bookEntryIndex - 1].chapterCount,
            }
          : null;

    const nextTarget =
      readerTarget.chapter < chapterCount
        ? { bookId: readerTarget.bookId, chapter: readerTarget.chapter + 1 }
        : bookEntryIndex >= 0 && bookEntryIndex < ORDERED_NT_BOOKS.length - 1
          ? {
              bookId: ORDERED_NT_BOOKS[bookEntryIndex + 1].id,
              chapter: 1,
            }
          : null;

    return (
      <div className="space-y-4 pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setReaderTarget(null)}
            className="-ml-2"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            К книгам
          </Button>
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-[var(--accent-ochre-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-ochre)]">
              {meta.shortRu} {readerTarget.chapter} из {chapterCount}
            </span>
            {onGoHome && (
              <button
                type="button"
                onClick={() => {
                  setReaderTarget(null);
                  onGoHome();
                }}
                aria-label="На главный экран"
                className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <HomeIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
                <span>Меню</span>
              </button>
            )}
          </div>
        </div>

        <div className="papyrus-surface rounded-2xl border border-[var(--border-soft)] px-4 py-5">
          <div className="space-y-4">
            <header className="space-y-1.5 border-b border-[var(--border-soft)] pb-3.5">
              <RubricLabel>{bookEntry?.sectionTag ?? 'Новый Завет'}</RubricLabel>
              <h2 className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)]">
                {meta.ruTitle}, глава {readerTarget.chapter}
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                Синодальный перевод
              </p>
            </header>

            {isLoadingBook && verses.length === 0 ? (
              <p className="py-6 text-center text-sm text-[var(--text-secondary)]">
                Открываем главу…
              </p>
            ) : loadError ? (
              <p className="py-4 text-sm text-[var(--accent-crisis)]">
                {loadError}
              </p>
            ) : (
              <div className="space-y-3">
                {verses.map((verse, idx) => {
                  const useDropCap = idx === 0;
                  const dropParts = useDropCap ? splitDropCap(verse.text) : null;

                  return (
                    <p
                      key={verse.n}
                      className={[
                        'm-0 font-serif text-[1.0625rem] leading-[1.82] text-[var(--text-primary)]',
                        useDropCap ? 'flow-root' : '',
                      ].join(' ')}
                    >
                      {useDropCap && dropParts ? (
                        <>
                          <span className="rubric-drop-cap-wrap">
                            <sup className="mr-0.5 mt-0.5 select-none font-sans text-[0.65rem] font-semibold leading-none text-[var(--accent-rubric)]/80">
                              {verse.n}
                            </sup>
                            {dropParts.prefix && (
                              <span className="mr-0.5 mt-1 font-serif text-base font-medium leading-none text-[var(--accent-rubric)]/80">
                                {dropParts.prefix.trim()}
                              </span>
                            )}
                            <span className="rubric-drop-cap-letter">
                              {dropParts.letter}
                            </span>
                          </span>
                          <span>{dropParts.rest}</span>
                        </>
                      ) : (
                        <>
                          <sup className="relative -top-[0.38em] mr-1.5 select-none align-baseline font-sans text-[0.68rem] font-semibold leading-none text-[var(--accent-rubric)]/75">
                            {verse.n}
                          </sup>
                          <span>{verse.text}</span>
                        </>
                      )}
                    </p>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <StoneDivider variant="line" />

        <div className="grid grid-cols-2 gap-2.5">
          {prevTarget ? (
            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={() => openChapter(prevTarget.bookId, prevTarget.chapter)}
            >
              <ChevronLeftIcon className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {prevTarget.bookId === readerTarget.bookId
                  ? `Глава ${prevTarget.chapter}`
                  : `${NT_BOOK_META[prevTarget.bookId].shortRu} ${prevTarget.chapter}`}
              </span>
            </Button>
          ) : (
            <span />
          )}

          {nextTarget ? (
            <Button
              variant="ochre"
              size="md"
              fullWidth
              onClick={() => openChapter(nextTarget.bookId, nextTarget.chapter)}
            >
              <span className="truncate">
                {nextTarget.bookId === readerTarget.bookId
                  ? `Глава ${nextTarget.chapter}`
                  : `${NT_BOOK_META[nextTarget.bookId].shortRu} ${nextTarget.chapter}`}
              </span>
              <ChevronRightIcon className="h-4 w-4 shrink-0" />
            </Button>
          ) : (
            <span />
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // Оглавление Нового Завета + поиск + «Продолжить чтение»
  // =========================================================================
  const trimmedQuery = searchQuery.trim();
  const isSearchActive = trimmedQuery.length > 0;

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <RubricLabel>Полный Новый Завет · 27 книг</RubricLabel>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Святое Евангелие, Деяния, Послания апостолов и Откровение в
          Синодальном переводе — полностью офлайн.
        </p>
      </div>

      {/* Быстрый поиск по ссылке, книге или слову */}
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Ин 3, Римлянам или слово (заповедь)…"
          aria-label="Поиск по Новому Завету"
          className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] py-2.5 pl-10 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-colors focus:border-[var(--accent-ochre)]"
        />
        {isSearchActive && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Очистить поиск"
            className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Карточка «Продолжить чтение» */}
      {!isSearchActive && bookmark && (
        <Card
          tone="ochre"
          variant="stone"
          padding="sm"
          interactive
          onClick={() => openChapter(bookmark.bookId, bookmark.chapter)}
        >
          <div className="flex items-center justify-between gap-3 p-1">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-card)] text-[var(--accent-rubric)]">
                <BookOpenIcon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
                  Продолжить чтение
                </p>
                <p className="truncate font-serif text-sm font-semibold text-[var(--text-primary)]">
                  {NT_BOOK_META[bookmark.bookId].ruTitle} · глава {bookmark.chapter}
                </p>
              </div>
            </div>
            <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--accent-ochre)]" />
          </div>
        </Card>
      )}

      {/* Результаты поиска */}
      {isSearchActive ? (
        <div className="space-y-3">
          {parsedRef && (
            <Card
              tone="ochre"
              padding="md"
              interactive
              onClick={() => openChapter(parsedRef.bookId, parsedRef.chapter)}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <RubricLabel>Быстрый переход</RubricLabel>
                  <p className="mt-0.5 font-serif text-base font-semibold text-[var(--text-primary)]">
                    {NT_BOOK_META[parsedRef.bookId].ruTitle}, глава{' '}
                    {parsedRef.chapter}
                    {parsedRef.verse ? ` (ст. ${parsedRef.verse})` : ''}
                  </p>
                </div>
                <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--accent-ochre)]" />
              </div>
            </Card>
          )}

          {matchingBooks && matchingBooks.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Книги ({matchingBooks.length})
              </p>
              <div className="space-y-1.5">
                {matchingBooks.map((book) => {
                  const meta = NT_BOOK_META[book.id];
                  return (
                    <Card
                      key={book.id}
                      tone="default"
                      padding="sm"
                      interactive
                      onClick={() => openChapter(book.id, 1)}
                    >
                      <div className="flex items-center justify-between gap-2 px-1">
                        <div className="min-w-0">
                          <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                            {meta.ruTitle}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {meta.shortRu} · глав: {book.chapterCount}
                          </p>
                        </div>
                        <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {isSearchingVerses && (
            <p className="text-center text-xs text-[var(--text-muted)]">
              Ищем в тексте Нового Завета…
            </p>
          )}

          {!isSearchingVerses && verseHits.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Найденные стихи ({verseHits.length}
                {verseHits.length === 24 ? '+' : ''})
              </p>
              <div className="space-y-2">
                {verseHits.map((hit, i) => {
                  const meta = NT_BOOK_META[hit.bookId];
                  return (
                    <Card
                      key={`${hit.bookId}-${hit.chapter}-${hit.verse}-${i}`}
                      tone="default"
                      padding="sm"
                      interactive
                      onClick={() => openChapter(hit.bookId, hit.chapter)}
                    >
                      <div className="space-y-1 px-1">
                        <div className="flex items-center justify-between gap-2">
                          <RubricLabel>
                            {meta.shortRu} {hit.chapter}:{hit.verse}
                          </RubricLabel>
                          <ChevronRightIcon className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        </div>
                        <p className="line-clamp-3 font-serif text-xs leading-relaxed text-[var(--text-primary)]">
                          {hit.snippet}
                        </p>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {!parsedRef &&
            (!matchingBooks || matchingBooks.length === 0) &&
            !isSearchingVerses &&
            verseHits.length === 0 && (
              <Card tone="subtle" padding="md">
                <p className="text-center text-xs leading-relaxed text-[var(--text-secondary)]">
                  Ничего не найдено. Попробуйте ввести название книги, ссылку
                  (например, «Ин 3» или «Мф 5») или слово от 3 букв.
                </p>
              </Card>
            )}
        </div>
      ) : (
        /* Список 27 книг Нового Завета по разделам */
        <div className="space-y-5">
          {NT_BOOK_GROUPS.map((group) => (
            <section key={group.id} className="space-y-2">
              <p className="px-0.5 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                {group.label}
              </p>

              <div className="space-y-2">
                {group.books.map((book) => {
                  const meta = NT_BOOK_META[book.id];
                  const isExpanded = expandedBookId === book.id;

                  return (
                    <Card
                      key={book.id}
                      tone="default"
                      padding="none"
                      className="overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (book.chapterCount === 1) {
                            openChapter(book.id, 1);
                          } else {
                            setExpandedBookId(isExpanded ? null : book.id);
                          }
                        }}
                        aria-expanded={book.chapterCount > 1 ? isExpanded : undefined}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="font-serif text-sm font-semibold leading-snug text-[var(--text-primary)]">
                            {meta.ruTitle}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                            {meta.shortRu} ·{' '}
                            {book.chapterCount === 1
                              ? '1 глава'
                              : `${book.chapterCount} глав`}
                          </p>
                        </div>
                        {book.chapterCount === 1 ? (
                          <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                        ) : (
                          <ChevronDownIcon
                            className={[
                              'h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150',
                              isExpanded ? 'rotate-180' : '',
                            ].join(' ')}
                          />
                        )}
                      </button>

                      {isExpanded && book.chapterCount > 1 && (
                        <div className="border-t border-[var(--border-soft)] bg-[var(--bg-subtle)]/40 px-3.5 py-3">
                          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-7">
                            {Array.from(
                              { length: book.chapterCount },
                              (_, idx) => idx + 1,
                            ).map((chapter) => {
                              const isLastRead =
                                bookmark?.bookId === book.id &&
                                bookmark?.chapter === chapter;
                              return (
                                <button
                                  key={chapter}
                                  type="button"
                                  onClick={() => openChapter(book.id, chapter)}
                                  className={[
                                    'flex h-9 items-center justify-center rounded-xl border text-xs font-medium transition-colors cursor-pointer tabular-nums',
                                    isLastRead
                                      ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)] font-semibold'
                                      : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-ochre)]',
                                  ].join(' ')}
                                >
                                  {chapter}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
