import { useEffect, useMemo, useState } from 'react';
import type {
  FullPsalterData,
  FullPsalterKathisma,
  FullPsalterPsalm,
  PsalterBookmark,
} from '../../types';
import { PSALM_HISTORICAL_CONTEXTS } from '../../data/psalmContexts';
import { PSALMS_BY_ID } from '../../data/psalms';
import { useBackButtonHandler } from '../../services/nativeBridge';
import {
  findKathismaByNumber,
  findPsalmByLxx,
  getCachedFullPsalter,
  loadFullPsalter,
  loadPsalterBookmark,
  savePsalterBookmark,
} from '../../utils/psalterLoader';
import {
  Badge,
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
import { HistoricalContextBox } from '../prayer/HistoricalContextBox';

interface FullPsalterViewProps {
  onGoHome?: () => void;
  onReadingStateChange?: (isReading: boolean) => void;
}

type ReaderTarget =
  | { kind: 'psalm'; psalmNumber: number }
  | { kind: 'kathisma'; kathismaNumber: number };

const SLAVA_DOXOLOGY =
  'Слава Отцу, и Сыну, и Святому Духу, и ныне, и присно, и во веки веков. Аминь.';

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

function PsalmBookText({
  psalm,
  verseFrom,
  verseTo,
  showDropCap = true,
}: {
  psalm: FullPsalterPsalm;
  verseFrom?: number;
  verseTo?: number;
  showDropCap?: boolean;
}) {
  const verses = useMemo(() => {
    if (verseFrom === undefined && verseTo === undefined) return psalm.verses;
    return psalm.verses.filter(
      (v) =>
        (verseFrom === undefined || v.n >= verseFrom) &&
        (verseTo === undefined || v.n <= verseTo),
    );
  }, [psalm.verses, verseFrom, verseTo]);

  return (
    <div className="space-y-3">
      {verses.map((verse, idx) => {
        const useDropCap = showDropCap && idx === 0;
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
                  <span className="rubric-drop-cap-letter">{dropParts.letter}</span>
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
  );
}

export function FullPsalterView({
  onGoHome,
  onReadingStateChange,
}: FullPsalterViewProps) {
  const [data, setData] = useState<FullPsalterData | null>(() =>
    getCachedFullPsalter(),
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() => !getCachedFullPsalter());

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedKathisma, setExpandedKathisma] = useState<number | null>(1);
  const [bookmark, setBookmark] = useState<PsalterBookmark | null>(() =>
    loadPsalterBookmark(),
  );
  const [readerTarget, setReaderTarget] = useState<ReaderTarget | null>(null);

  useBackButtonHandler(Boolean(readerTarget), () => setReaderTarget(null));

  useEffect(() => {
    if (data) return;
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    loadFullPsalter()
      .then((loaded) => {
        if (!cancelled) {
          setData(loaded);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Не удалось загрузить полную Псалтирь.',
          );
          setIsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [data]);

  useEffect(() => {
    onReadingStateChange?.(Boolean(readerTarget));
    if (readerTarget) {
      window.scrollTo({ top: 0 });
    }
    return () => {
      if (readerTarget) {
        onReadingStateChange?.(false);
      }
    };
  }, [readerTarget, onReadingStateChange]);

  const openPsalm = (psalmNumber: number) => {
    if (!data) return;
    const psalm = findPsalmByLxx(data, psalmNumber);
    if (!psalm) return;
    setBookmark(
      savePsalterBookmark({
        mode: 'psalm',
        kathisma: psalm.kathisma,
        psalmNumber: psalm.numberLxx,
      }),
    );
    setReaderTarget({ kind: 'psalm', psalmNumber: psalm.numberLxx });
  };

  const openKathisma = (kathismaNumber: number) => {
    if (!data) return;
    const kathisma = findKathismaByNumber(data, kathismaNumber);
    if (!kathisma) return;
    const firstPsalm = kathisma.slavas[0]?.psalms[0] ?? 1;
    setBookmark(
      savePsalterBookmark({
        mode: 'kathisma',
        kathisma: kathisma.number,
        psalmNumber: firstPsalm,
      }),
    );
    setReaderTarget({ kind: 'kathisma', kathismaNumber: kathisma.number });
  };

  // Результаты поиска по номеру или слову/фразе
  const searchResults = useMemo(() => {
    const q = searchQuery.trim();
    if (!q || !data) return null;

    const lower = q.toLowerCase();
    const numericMatch = /^\d{1,3}$/.exec(q);
    if (numericMatch) {
      const num = Number(numericMatch[0]);
      const exact = data.psalms.filter(
        (p) =>
          p.numberLxx === num ||
          String(p.numberMasoretic ?? '') === String(num),
      );
      const partial = data.psalms.filter(
        (p) =>
          p.numberLxx !== num &&
          String(p.numberLxx).startsWith(String(num)),
      );
      return [...exact, ...partial].slice(0, 20).map((psalm) => ({
        psalm,
        matchedSnippet: psalm.firstLine,
      }));
    }

    const hits: Array<{ psalm: FullPsalterPsalm; matchedSnippet: string }> = [];
    for (const psalm of data.psalms) {
      if (psalm.title && psalm.title.toLowerCase().includes(lower)) {
        hits.push({ psalm, matchedSnippet: psalm.title });
        continue;
      }
      const matchedVerse = psalm.verses.find((v) =>
        v.text.toLowerCase().includes(lower),
      );
      if (matchedVerse) {
        hits.push({
          psalm,
          matchedSnippet: `${matchedVerse.n}. ${matchedVerse.text}`,
        });
      }
      if (hits.length >= 25) break;
    }
    return hits;
  }, [data, searchQuery]);

  // =========================================================================
  // ЭКРАН ЧТЕНИЯ ОТДЕЛЬНОГО ПСАЛМА
  // =========================================================================
  if (readerTarget?.kind === 'psalm' && data) {
    const psalm = findPsalmByLxx(data, readerTarget.psalmNumber);
    if (!psalm) return null;
    const psalmKey = `psalm-${psalm.numberLxx}`;
    const historicalContext = PSALM_HISTORICAL_CONTEXTS[psalmKey];
    const psalmSummary = PSALMS_BY_ID[psalmKey]?.athanasiusNote;
    const hasPrev = psalm.numberLxx > 1;
    const hasNext = psalm.numberLxx < 150;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setReaderTarget(null)}
            className="-ml-2"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            К 20 кафизмам
          </Button>

          <div className="flex items-center gap-1.5">
            <Badge tone="ochre">
              Кафизма {psalm.kathisma} · Слава {psalm.slava}
            </Badge>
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

        <article className="papyrus-surface space-y-5 rounded-2xl border border-[var(--border-soft)] px-4 py-5">
          <header className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <RubricLabel>Псалом {psalm.numberLxx}</RubricLabel>
              {psalm.numberMasoretic && (
                <span className="text-xs text-[var(--text-muted)]">
                  (в евр. нумерации — {psalm.numberMasoretic})
                </span>
              )}
            </div>
            {psalm.title && (
              <p className="font-serif text-sm italic leading-relaxed text-[var(--text-secondary)]">
                {psalm.title}
              </p>
            )}
            <p className="text-xs text-[var(--text-muted)]">
              Перевод {data.translation}
            </p>
          </header>

          <PsalmBookText psalm={psalm} />

          {(psalmSummary || historicalContext) && (
            <div className="pt-1">
              <HistoricalContextBox
                label="О чём этот псалом · контекст"
                summary={psalmSummary}
                text={historicalContext}
                defaultOpen={false}
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-3">
            <Button
              variant="secondary"
              size="sm"
              disabled={!hasPrev}
              onClick={() => openPsalm(psalm.numberLxx - 1)}
            >
              <ChevronLeftIcon className="h-4 w-4" />
              Предыдущий
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!hasNext}
              onClick={() => openPsalm(psalm.numberLxx + 1)}
            >
              Следующий псалом
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
          </div>
        </article>
      </div>
    );
  }

  // =========================================================================
  // ЭКРАН ЧТЕНИЯ КАФИЗМЫ ЦЕЛИКОМ (3 «СЛАВЫ»)
  // =========================================================================
  if (readerTarget?.kind === 'kathisma' && data) {
    const kathisma: FullPsalterKathisma | undefined = findKathismaByNumber(
      data,
      readerTarget.kathismaNumber,
    );
    if (!kathisma) return null;
    const hasPrev = kathisma.number > 1;
    const hasNext = kathisma.number < 20;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setReaderTarget(null)}
            className="-ml-2"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            К 20 кафизмам
          </Button>

          <div className="flex items-center gap-1.5">
            <Badge tone="ochre">{kathisma.psalmRange}</Badge>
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

        <article className="papyrus-surface space-y-6 rounded-2xl border border-[var(--border-soft)] px-4 py-5">
          <header className="space-y-1 text-center">
            <RubricLabel>Полная Псалтирь</RubricLabel>
            <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
              {kathisma.title}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {kathisma.psalmRange} · перевод {data.translation}
            </p>
          </header>

          <StoneDivider variant="triad" />

          {kathisma.slavas.map((slava) => (
            <section key={slava.number} className="space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-soft)] pb-1.5">
                <RubricLabel>
                  Слава {slava.number}-я
                  {slava.verseRange
                    ? ` · ст. ${slava.verseRange.fromVerse}–${slava.verseRange.toVerse}`
                    : ''}
                </RubricLabel>
              </div>

              {slava.psalms.map((pNum, pIdx) => {
                const psalm = findPsalmByLxx(data, pNum);
                if (!psalm) return null;
                const psalmKey = `psalm-${psalm.numberLxx}`;
                const historicalContext = PSALM_HISTORICAL_CONTEXTS[psalmKey];
                const psalmSummary = PSALMS_BY_ID[psalmKey]?.athanasiusNote;

                return (
                  <div key={`${slava.number}-${pNum}`} className="space-y-3.5">
                    {pIdx > 0 && <StoneDivider variant="line" />}
                    <header className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                          Псалом {psalm.numberLxx}
                        </h3>
                        {psalm.numberMasoretic && (
                          <span className="text-xs text-[var(--text-muted)]">
                            (евр. {psalm.numberMasoretic})
                          </span>
                        )}
                      </div>
                      {psalm.title && (!slava.verseRange || slava.number === 1) && (
                        <p className="font-serif text-xs italic leading-relaxed text-[var(--text-secondary)]">
                          {psalm.title}
                        </p>
                      )}
                    </header>

                    <PsalmBookText
                      psalm={psalm}
                      verseFrom={slava.verseRange?.fromVerse}
                      verseTo={slava.verseRange?.toVerse}
                      showDropCap={!slava.verseRange || slava.number === 1}
                    />

                    {(psalmSummary || historicalContext) &&
                      (!slava.verseRange || slava.number === 3) && (
                        <HistoricalContextBox
                          label="О чём этот псалом · контекст"
                          summary={psalmSummary}
                          text={historicalContext}
                          defaultOpen={false}
                        />
                      )}
                  </div>
                );
              })}

              <div className="rounded-xl border border-[var(--accent-rubric)]/30 bg-[var(--accent-rubric-soft)]/55 px-3.5 py-2.5 text-center">
                <p className="font-serif text-xs italic leading-relaxed text-[var(--accent-rubric)]">
                  {SLAVA_DOXOLOGY}
                </p>
              </div>
            </section>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-3">
            <Button
              variant="secondary"
              size="sm"
              disabled={!hasPrev}
              onClick={() => openKathisma(kathisma.number - 1)}
            >
              <ChevronLeftIcon className="h-4 w-4" />
              Кафизма {kathisma.number - 1}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={!hasNext}
              onClick={() => openKathisma(kathisma.number + 1)}
            >
              Кафизма {kathisma.number + 1}
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
          </div>
        </article>
      </div>
    );
  }

  // =========================================================================
  // КАТАЛОГ ПОЛНОЙ ПСАЛТИРИ (ПОИСК + ЗАКЛАДКА + 20 КАФИЗМ)
  // =========================================================================
  if (isLoading) {
    return (
      <Card tone="default" padding="lg">
        <p className="text-center text-sm text-[var(--text-secondary)]">
          Открываем Псалтирь (150 псалмов)…
        </p>
      </Card>
    );
  }

  if (loadError || !data) {
    return (
      <Card tone="crisis" padding="md">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Не удалось открыть Псалтирь
          </p>
          <p className="text-xs text-[var(--text-secondary)]">{loadError}</p>
        </div>
      </Card>
    );
  }

  const bookmarkedPsalm = bookmark
    ? findPsalmByLxx(data, bookmark.psalmNumber)
    : undefined;

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <RubricLabel>Полная Псалтирь · 150 псалмов</RubricLabel>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Перевод {data.translation}. Все 20 кафизм доступны полностью офлайн.
        </p>
      </div>

      {/* Быстрый поиск по номеру или слову */}
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Номер псалма (90, 50) или слово (пастырь, помилуй)"
          aria-label="Поиск по Псалтири"
          className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] py-2.5 pl-10 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-ochre)]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Очистить поиск"
            className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Карточка «Продолжить чтение» */}
      {bookmark && bookmarkedPsalm && !searchResults && (
        <Card
          tone="ochre"
          variant="stone"
          padding="md"
          interactive
          onClick={() =>
            bookmark.mode === 'kathisma'
              ? openKathisma(bookmark.kathisma)
              : openPsalm(bookmark.psalmNumber)
          }
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <RubricLabel>Продолжить чтение</RubricLabel>
              <p className="font-serif text-base font-semibold text-[var(--text-primary)]">
                {bookmark.mode === 'kathisma'
                  ? `Кафизма ${bookmark.kathisma}`
                  : `Псалом ${bookmark.psalmNumber} · Кафизма ${bookmark.kathisma}`}
              </p>
              <p className="truncate text-xs text-[var(--text-secondary)]">
                {bookmarkedPsalm.firstLine}
              </p>
            </div>
            <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--accent-ochre)]" />
          </div>
        </Card>
      )}

      {/* Результаты поиска или список 20 кафизм */}
      {searchResults ? (
        <div className="space-y-2">
          <p className="text-xs text-[var(--text-muted)]">
            {searchResults.length > 0
              ? `Найдено псалмов: ${searchResults.length}`
              : 'По вашему запросу ничего не найдено'}
          </p>
          {searchResults.map(({ psalm, matchedSnippet }) => (
            <Card
              key={psalm.numberLxx}
              tone="default"
              padding="md"
              interactive
              onClick={() => openPsalm(psalm.numberLxx)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-base font-semibold text-[var(--text-primary)]">
                      Псалом {psalm.numberLxx}
                    </span>
                    <Badge tone="neutral">Кафизма {psalm.kathisma}</Badge>
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {matchedSnippet}
                  </p>
                </div>
                <ChevronRightIcon className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {data.kathismas.map((kathisma) => {
            const isOpen = expandedKathisma === kathisma.number;
            return (
              <Card
                key={kathisma.number}
                tone="default"
                padding="none"
                className="overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedKathisma(isOpen ? null : kathisma.number)
                  }
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-serif text-base font-semibold text-[var(--text-primary)]">
                      {kathisma.title}{' '}
                      <span className="font-sans text-xs font-normal text-[var(--text-secondary)]">
                        · {kathisma.psalmRange}
                      </span>
                    </p>
                  </div>
                  <ChevronDownIcon
                    className={[
                      'h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150',
                      isOpen ? 'rotate-180' : '',
                    ].join(' ')}
                  />
                </button>

                {isOpen && (
                  <div className="space-y-3.5 border-t border-[var(--border-soft)] px-4 py-3.5">
                    {kathisma.slavas.map((slava) => (
                      <div key={slava.number} className="space-y-1.5">
                        <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-rubric)]">
                          Слава {slava.number}
                          {slava.verseRange
                            ? ` · ст. ${slava.verseRange.fromVerse}–${slava.verseRange.toVerse}`
                            : ''}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {slava.psalms.map((pNum) => {
                            const ps = findPsalmByLxx(data, pNum);
                            return (
                              <button
                                key={`${slava.number}-${pNum}`}
                                type="button"
                                onClick={() => openPsalm(pNum)}
                                title={ps?.firstLine}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ochre)] hover:bg-[var(--accent-ochre-soft)] cursor-pointer"
                              >
                                <span>Пс. {pNum}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    <div className="pt-1">
                      <Button
                        variant="secondary"
                        size="sm"
                        fullWidth
                        onClick={() => openKathisma(kathisma.number)}
                      >
                        <BookOpenIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
                        Читать {kathisma.title.toLowerCase()} целиком
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
