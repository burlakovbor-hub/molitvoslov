import { useEffect, useMemo, useState } from 'react';
import {
  NT_BOOK_META,
  type DailyScripture,
  type FontSizePreference,
  type LiturgicalLine,
  type LiturgicalRole,
  type LiturgyGlossaryEntry,
  type LiturgyLanguageMode,
  type LiturgyPart,
  type LiturgySection,
  type ThemePreference,
} from '../types';
import {
  ALL_LITURGY_SECTIONS,
  LITURGY_GLOSSARY_BY_ID,
  LITURGY_PART_META,
} from '../data/liturgy';
import { getReadingsForDate } from '../data/lectionary/yearReadings';
import {
  resolveReadingsForDateAsync,
  resolveReadingsForDateSync,
} from '../services/bibleLoader';
import { useAppStore } from '../store';
import { formatIsoDateKey } from '../utils/orthodoxCalendar';
import { tokenizeTextWithGlossary } from '../utils/liturgyGlossaryMatcher';
import { DailyScriptureStep } from '../components/prayer/steps';
import { PrayerDndButton } from '../components/prayer/PrayerDndButton';
import {
  Badge,
  BookOpenIcon,
  BottomSheet,
  Button,
  Card,
  ChaliceIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CompassIcon,
  HomeIcon,
  MosaicBorder,
  RubricLabel,
  StoneDivider,
  TypeIcon,
} from '../components/ui';

interface LiturgyPageProps {
  onBack: () => void;
  onOpenThanksgiving: () => void;
  initialSectionId?: string;
}

const STORAGE_LANG_KEY = 'molitvennik.liturgy.languageMode';
const STORAGE_CONTEXT_KEY = 'molitvennik.liturgy.showContext';

const LANGUAGE_OPTIONS: { value: LiturgyLanguageMode; label: string }[] = [
  { value: 'csl', label: 'ЦСЯ' },
  { value: 'ru', label: 'Рус' },
  { value: 'parallel', label: 'Столбиками' },
];

const ROLE_META: Record<
  Exclude<LiturgicalRole, 'silent_prayer' | 'rubric'>,
  { label: string; colorClass: string }
> = {
  priest: {
    label: 'Священник',
    colorClass: 'text-[var(--accent-rubric)]',
  },
  deacon: {
    label: 'Диакон',
    colorClass: 'text-[var(--accent-ochre)]',
  },
  choir: {
    label: 'Хор',
    colorClass: 'text-[var(--accent-slate-ink)]',
  },
};

const FONT_SIZE_OPTIONS: { value: FontSizePreference; label: string }[] = [
  { value: 'sm', label: 'Мелкий' },
  { value: 'md', label: 'Обычный' },
  { value: 'lg', label: 'Крупный' },
  { value: 'xl', label: 'Крупнее' },
  { value: 'xxl', label: 'Очень крупный' },
];

const THEME_OPTIONS: {
  id: ThemePreference;
  label: string;
  bg: string;
  ink: string;
  isAuto?: boolean;
}[] = [
  { id: 'auto', label: 'Авто', bg: '#F7F0E1', ink: '#262019', isAuto: true },
  { id: 'warm_light', label: 'Папирус', bg: '#F7F0E1', ink: '#262019' },
  { id: 'sepia', label: 'Пергамент', bg: '#EFE5D1', ink: '#2A221A' },
  { id: 'night', label: 'Камень', bg: '#171512', ink: '#E7DFD2' },
];

const PART_ORDER: LiturgyPart[] = ['proskomedia', 'catechumens', 'faithful'];

function loadStoredLanguageMode(): LiturgyLanguageMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (raw === 'csl' || raw === 'ru' || raw === 'parallel') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'parallel';
}

function loadStoredShowContext(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_CONTEXT_KEY);
    if (raw === '0') return false;
    if (raw === '1') return true;
  } catch {
    // ignore storage errors
  }
  return true;
}

function GlossaryAnnotatedText({
  text,
  onSelectEntry,
}: {
  text: string;
  onSelectEntry: (entry: LiturgyGlossaryEntry) => void;
}) {
  const segments = useMemo(() => tokenizeTextWithGlossary(text), [text]);

  return (
    <>
      {segments.map((segment, index) =>
        segment.entry ? (
          <span
            key={`${segment.entry.id}-${index}`}
            role="button"
            tabIndex={0}
            onClick={() => onSelectEntry(segment.entry!)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelectEntry(segment.entry!);
              }
            }}
            className="cursor-pointer rounded-xs underline decoration-dotted decoration-[var(--accent-ochre)]/85 underline-offset-[3px] transition-colors hover:text-[var(--accent-rubric)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-ochre)]"
          >
            {segment.text}
          </span>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  );
}

function SilentPrayerBlock({
  line,
  languageMode,
  isXxl,
  onSelectGlossary,
}: {
  line: LiturgicalLine;
  languageMode: LiturgyLanguageMode;
  isXxl: boolean;
  onSelectGlossary: (entry: LiturgyGlossaryEntry) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)]/80 overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left cursor-pointer"
      >
        <div className="min-w-0 space-y-0.5">
          <RubricLabel>Тайная молитва в алтаре</RubricLabel>
          {line.label && (
            <p className="text-xs font-medium text-[var(--text-primary)]">
              {line.label}
            </p>
          )}
        </div>
        <ChevronDownIcon
          className={[
            'h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150',
            isOpen ? 'rotate-180' : '',
          ].join(' ')}
        />
      </button>

      {isOpen && (
        <div className="border-t border-[var(--border-soft)] px-3.5 py-3">
          {languageMode === 'parallel' ? (
            <div className="grid grid-cols-2" lang="ru">
              <div
                className={[
                  'min-w-0 border-r border-[var(--border-soft)] font-serif text-[var(--text-primary)] [overflow-wrap:anywhere] hyphens-auto',
                  isXxl
                    ? 'pr-1.5 text-[0.76em] leading-[1.52]'
                    : 'pr-2.5 text-[0.88em] leading-[1.58]',
                ].join(' ')}
              >
                <GlossaryAnnotatedText
                  text={line.csl}
                  onSelectEntry={onSelectGlossary}
                />
              </div>
              <div
                className={[
                  'min-w-0 font-serif text-[var(--text-primary)] [overflow-wrap:anywhere] hyphens-auto',
                  isXxl
                    ? 'pl-1.5 text-[0.76em] leading-[1.52]'
                    : 'pl-2.5 text-[0.88em] leading-[1.58]',
                ].join(' ')}
              >
                <GlossaryAnnotatedText
                  text={line.ru}
                  onSelectEntry={onSelectGlossary}
                />
              </div>
            </div>
          ) : (
            <p className="font-serif text-[0.95rem] leading-[1.72] text-[var(--text-primary)]">
              <GlossaryAnnotatedText
                text={languageMode === 'csl' ? line.csl : line.ru}
                onSelectEntry={onSelectGlossary}
              />
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function LiturgicalLineRow({
  line,
  languageMode,
  isXxl,
  onSelectGlossary,
}: {
  line: LiturgicalLine;
  languageMode: LiturgyLanguageMode;
  isXxl: boolean;
  onSelectGlossary: (entry: LiturgyGlossaryEntry) => void;
}) {
  if (line.role === 'silent_prayer') {
    return (
      <SilentPrayerBlock
        line={line}
        languageMode={languageMode}
        isXxl={isXxl}
        onSelectGlossary={onSelectGlossary}
      />
    );
  }

  if (line.role === 'rubric') {
    const rubricText = languageMode === 'csl' ? line.csl : line.ru;
    return (
      <p className="border-l-2 border-[var(--accent-rubric)]/45 py-0.5 pl-3 text-xs italic leading-relaxed text-[var(--text-secondary)]">
        <GlossaryAnnotatedText
          text={rubricText}
          onSelectEntry={onSelectGlossary}
        />
      </p>
    );
  }

  const roleMeta = ROLE_META[line.role];

  if (languageMode === 'parallel') {
    return (
      <div className="space-y-1">
        <div className="flex flex-wrap items-baseline gap-2">
          <span
            className={[
              'text-[10px] font-semibold uppercase tracking-[0.12em]',
              roleMeta.colorClass,
            ].join(' ')}
          >
            {roleMeta.label}
          </span>
          {line.label && (
            <span className="text-[11px] font-medium text-[var(--text-muted)]">
              · {line.label}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2" lang="ru">
          <div
            className={[
              'min-w-0 border-r border-[var(--border-soft)] font-serif text-[var(--text-primary)] [overflow-wrap:anywhere] hyphens-auto',
              isXxl
                ? 'pr-1.5 text-[0.76em] leading-[1.52]'
                : 'pr-2.5 text-[0.88em] leading-[1.58]',
            ].join(' ')}
          >
            <GlossaryAnnotatedText
              text={line.csl}
              onSelectEntry={onSelectGlossary}
            />
          </div>
          <div
            className={[
              'min-w-0 font-serif text-[var(--text-primary)] [overflow-wrap:anywhere] hyphens-auto',
              isXxl
                ? 'pl-1.5 text-[0.76em] leading-[1.52]'
                : 'pl-2.5 text-[0.88em] leading-[1.58]',
            ].join(' ')}
          >
            <GlossaryAnnotatedText
              text={line.ru}
              onSelectEntry={onSelectGlossary}
            />
          </div>
        </div>
      </div>
    );
  }

  const singleText = languageMode === 'csl' ? line.csl : line.ru;

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-baseline gap-2">
        <span
          className={[
            'text-[10px] font-semibold uppercase tracking-[0.12em]',
            roleMeta.colorClass,
          ].join(' ')}
        >
          {roleMeta.label}
        </span>
        {line.label && (
          <span className="text-[11px] font-medium text-[var(--text-muted)]">
            · {line.label}
          </span>
        )}
      </div>

      <p className="font-serif text-[1.03rem] leading-[1.78] text-[var(--text-primary)] [overflow-wrap:break-word]">
        <GlossaryAnnotatedText
          text={singleText}
          onSelectEntry={onSelectGlossary}
        />
      </p>
    </div>
  );
}

export function LiturgyPage({
  onBack,
  onOpenThanksgiving,
  initialSectionId,
}: LiturgyPageProps) {
  const { state, dispatch } = useAppStore();
  const { preferences } = state;

  const [languageMode, setLanguageMode] = useState<LiturgyLanguageMode>(() =>
    loadStoredLanguageMode(),
  );
  const [showContext, setShowContext] = useState<boolean>(() =>
    loadStoredShowContext(),
  );
  const [activeSectionId, setActiveSectionId] = useState<string>(
    initialSectionId ?? ALL_LITURGY_SECTIONS[0].id,
  );
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isReadingsOpen, setIsReadingsOpen] = useState(false);
  const [activeGlossaryEntry, setActiveGlossaryEntry] =
    useState<LiturgyGlossaryEntry | null>(null);

  const today = useMemo(() => new Date(), []);
  const dateKey = useMemo(() => formatIsoDateKey(today), [today]);
  const todayLookup = useMemo(() => getReadingsForDate(today), [today]);
  const [resolvedReadings, setResolvedReadings] = useState<{
    gospel: DailyScripture;
    apostle: DailyScripture;
  }>(() => resolveReadingsForDateSync(today));

  useEffect(() => {
    setResolvedReadings(resolveReadingsForDateSync(today));
    let cancelled = false;
    resolveReadingsForDateAsync(today).then((next) => {
      if (!cancelled) {
        setResolvedReadings(next);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [dateKey, today]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, languageMode);
    } catch {
      // ignore storage errors
    }
  }, [languageMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CONTEXT_KEY, showContext ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [showContext]);

  useEffect(() => {
    if (initialSectionId) {
      const target = document.getElementById(`liturgy-${initialSectionId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [initialSectionId]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const id = visible[0].target.getAttribute('data-section-id');
          if (id) {
            setActiveSectionId(id);
          }
        }
      },
      { rootMargin: '-18% 0px -62% 0px', threshold: 0.01 },
    );

    ALL_LITURGY_SECTIONS.forEach((section) => {
      const el = document.getElementById(`liturgy-${section.id}`);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleJumpToSection = (sectionId: string) => {
    setActiveSectionId(sectionId);
    setIsTocOpen(false);
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`liturgy-${sectionId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const formattedToday = useMemo(() => {
    const raw = new Intl.DateTimeFormat('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(today);
    return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : raw;
  }, [today]);

  const sectionsByPart = useMemo(() => {
    return PART_ORDER.map((part) => ({
      part,
      meta: LITURGY_PART_META[part],
      sections: ALL_LITURGY_SECTIONS.filter((s) => s.part === part),
    }));
  }, []);

  const renderSection = (section: LiturgySection, isLastInAll: boolean) => {
    const glossaryChips = (section.glossaryIds ?? [])
      .map((id) => LITURGY_GLOSSARY_BY_ID[id])
      .filter((item): item is LiturgyGlossaryEntry => Boolean(item));

    return (
      <section
        key={section.id}
        id={`liturgy-${section.id}`}
        data-section-id={section.id}
        className="scroll-mt-32 space-y-4"
      >
        <header className="space-y-1">
          <h2 className="font-serif text-lg font-semibold leading-snug text-[var(--text-primary)]">
            {section.title}
          </h2>
        </header>

        {showContext && (
          <Card tone="default" variant="stone" padding="sm">
            <div className="space-y-1.5 px-0.5">
              <RubricLabel>Что сейчас происходит</RubricLabel>
              <p className="text-[0.8125rem] leading-relaxed text-[var(--text-secondary)]">
                {section.contextNote}
              </p>
            </div>
          </Card>
        )}

        {languageMode === 'parallel' && (
          <div className="grid grid-cols-2 border-b border-[var(--border-soft)] pb-1 text-[0.65rem] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
            <span className={preferences.fontSize === 'xxl' ? 'pr-1.5 truncate' : 'pr-2.5'}>
              Церковнославянский
            </span>
            <span className={preferences.fontSize === 'xxl' ? 'pl-1.5 truncate' : 'pl-2.5'}>
              Русский перевод
            </span>
          </div>
        )}

        <div className="space-y-3.5">
          {section.lines.map((line) => (
            <LiturgicalLineRow
              key={line.id}
              line={line}
              languageMode={languageMode}
              isXxl={preferences.fontSize === 'xxl'}
              onSelectGlossary={setActiveGlossaryEntry}
            />
          ))}
        </div>

        {section.specialWidget === 'daily_readings' && (
          <Card tone="ochre" variant="stone" padding="md">
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <RubricLabel>Сегодняшние чтения Литургии</RubricLabel>
                  <Badge tone="neutral">{formattedToday}</Badge>
                </div>
                <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                  {todayLookup.dayInfo.liturgicalTitle}
                </p>
              </div>

              <div className="space-y-2">
                <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)]/85 px-3 py-2.5 space-y-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-semibold text-[var(--accent-slate-ink)]">
                      Апостол
                    </span>
                    <div className="flex items-center gap-1">
                      <Badge tone="slate">{todayLookup.apostle.zachalo}</Badge>
                      <Badge tone="neutral">{todayLookup.apostle.reference}</Badge>
                    </div>
                  </div>
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    {NT_BOOK_META[todayLookup.apostle.bookId].ruTitle}
                  </p>
                  {todayLookup.apostle.title && (
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {todayLookup.apostle.title}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)]/85 px-3 py-2.5 space-y-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-semibold text-[var(--accent-rubric)]">
                      Евангелие
                    </span>
                    <div className="flex items-center gap-1">
                      <Badge tone="ochre">{todayLookup.gospel.zachalo}</Badge>
                      <Badge tone="neutral">{todayLookup.gospel.reference}</Badge>
                    </div>
                  </div>
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    {NT_BOOK_META[todayLookup.gospel.bookId].ruTitle}
                  </p>
                  {todayLookup.gospel.title && (
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {todayLookup.gospel.title}
                    </p>
                  )}
                </div>
              </div>

              <Button
                variant="ochre"
                size="md"
                fullWidth
                onClick={() => setIsReadingsOpen(true)}
              >
                <BookOpenIcon className="h-4 w-4" />
                Открыть сегодняшние чтения и контекст
              </Button>
            </div>
          </Card>
        )}

        {glossaryChips.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Словарь раздела
            </p>
            <div className="flex flex-wrap gap-1.5">
              {glossaryChips.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setActiveGlossaryEntry(entry)}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)]/90 px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-ochre)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <span className="underline decoration-dotted decoration-[var(--accent-ochre)] underline-offset-2">
                    {entry.term}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {section.specialWidget === 'thanksgiving_bridge' && (
          <Card tone="ochre" variant="stone" padding="lg" className="mt-4">
            <div className="space-y-3">
              <div className="space-y-1">
                <RubricLabel>После Причастия</RubricLabel>
                <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                  Благодарственные молитвы по Святом Причащении
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Если вы сегодня причастились, можно спокойно перейти к
                  сквозному благодарственному правилу — прямо в храме или по
                  дороге домой.
                </p>
              </div>
              <Button
                variant="ochre"
                size="lg"
                fullWidth
                onClick={onOpenThanksgiving}
              >
                <ChaliceIcon className="h-4 w-4" />
                Перейти к Благодарственным после Причастия
                <ChevronRightIcon className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        )}

        {!isLastInAll && <StoneDivider variant="line" className="pt-2" />}
      </section>
    );
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-[var(--bg-canvas)] sm:border-x sm:border-[var(--border-soft)]">
      {/* Липкая верхняя панель управления */}
      <header className="sticky top-0 z-30 pt-safe border-b border-[var(--border-soft)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div className="flex items-center justify-between gap-1.5 px-3 pt-2.5 pb-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Вернуться назад"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            <HomeIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
            <span>Меню</span>
          </button>

          <button
            type="button"
            onClick={() => setIsTocOpen(true)}
            className="inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--accent-ochre)]/50 bg-[var(--accent-ochre-soft)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ochre)] cursor-pointer"
          >
            <CompassIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-rubric)]" />
            <span className="truncate">Где сейчас служба?</span>
          </button>

          <PrayerDndButton />

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="Размер шрифта и тема"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <TypeIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 px-3 pb-2.5">
          <div
            role="radiogroup"
            aria-label="Режим языка Литургии"
            className="grid flex-1 grid-cols-3 gap-0.5 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-0.5"
          >
            {LANGUAGE_OPTIONS.map((option) => {
              const active = languageMode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setLanguageMode(option.value)}
                  className={[
                    'rounded-lg px-1.5 py-1 text-[11px] font-medium transition-all cursor-pointer truncate',
                    active
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  ].join(' ')}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowContext((prev) => !prev)}
            aria-pressed={showContext}
            className={[
              'shrink-0 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer',
              showContext
                ? 'border-[var(--accent-rubric)]/50 bg-[var(--accent-rubric-soft)] text-[var(--accent-rubric)]'
                : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-primary)]',
            ].join(' ')}
          >
            Пояснения
          </button>
        </div>

        <MosaicBorder />
      </header>

      {/* Папирусное полотно Литургии */}
      <main className="papyrus-surface flex-1 overflow-x-hidden px-3.5 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-5">
        <div className="space-y-6">
          <header className="space-y-2 text-center">
            <RubricLabel>Божественная литургия</RubricLabel>
            <h1 className="font-serif text-2xl font-semibold leading-tight text-[var(--text-primary)]">
              Святителя Иоанна Златоуста
            </h1>
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
              Нажимайте на подчёркнутые слова для пояснения, а кнопку «Где
              сейчас служба?» — чтобы сразу перейти к нужному моменту в храме.
            </p>
          </header>

          {languageMode === 'parallel' && preferences.fontSize === 'xxl' && (
            <Card tone="ochre" padding="sm">
              <div className="space-y-2 px-0.5">
                <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                  При «Очень крупном» шрифте два столбика могут казаться тесными.
                  Удобнее читать на одном языке:
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setLanguageMode('ru')}
                  >
                    Переключить на Рус
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setLanguageMode('csl')}
                  >
                    Переключить на ЦСЯ
                  </Button>
                </div>
              </div>
            </Card>
          )}

          <StoneDivider variant="triad" />

          {sectionsByPart.map(({ part, meta, sections }, partIdx) => (
            <div key={part} className="space-y-6">
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)]/75 px-4 py-3 text-center">
                <RubricLabel>Часть {partIdx + 1}</RubricLabel>
                <p className="mt-0.5 font-serif text-base font-semibold text-[var(--text-primary)]">
                  {meta.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  {meta.subtitle}
                </p>
              </div>

              {sections.map((section, sectionIdx) => {
                const isLastInAll =
                  partIdx === sectionsByPart.length - 1 &&
                  sectionIdx === sections.length - 1;
                return renderSection(section, isLastInAll);
              })}
            </div>
          ))}
        </div>
      </main>

      {/* Шторка «Где сейчас служба?» */}
      <BottomSheet
        open={isTocOpen}
        onClose={() => setIsTocOpen(false)}
        title="Где сейчас служба?"
        subtitle="Выберите возглас или момент, который звучит сейчас в храме"
      >
        <div className="space-y-5">
          {sectionsByPart.map(({ part, meta, sections }) => (
            <div key={part} className="space-y-2">
              <RubricLabel>{meta.title}</RubricLabel>
              <div className="space-y-1.5">
                {sections.map((section) => {
                  const isCurrent = section.id === activeSectionId;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => handleJumpToSection(section.id)}
                      className={[
                        'flex w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer',
                        isCurrent
                          ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)]'
                          : 'border-[var(--border-soft)] bg-[var(--bg-canvas)]/75 hover:border-[var(--border-strong)]',
                      ].join(' ')}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                          {section.shortTitle}
                        </p>
                        <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
                          {section.anchorHint}
                        </p>
                      </div>
                      <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </BottomSheet>

      {/* Карточка сложного слова */}
      <BottomSheet
        open={Boolean(activeGlossaryEntry)}
        onClose={() => setActiveGlossaryEntry(null)}
        title={activeGlossaryEntry?.term ?? 'Словарь Литургии'}
        subtitle={activeGlossaryEntry?.cslForm}
      >
        {activeGlossaryEntry && (
          <div className="space-y-4">
            <Card tone="ochre" variant="stone" padding="sm">
              <div className="space-y-1 px-0.5">
                <RubricLabel>Коротко</RubricLabel>
                <p className="font-serif text-base font-semibold text-[var(--text-primary)]">
                  {activeGlossaryEntry.shortMeaning}
                </p>
              </div>
            </Card>

            <p className="text-sm leading-relaxed text-[var(--text-primary)]">
              {activeGlossaryEntry.explanation}
            </p>
          </div>
        )}
      </BottomSheet>

      {/* Шторка с сегодняшними Апостолом и Евангелием */}
      <BottomSheet
        open={isReadingsOpen}
        onClose={() => setIsReadingsOpen(false)}
        title="Сегодняшние чтения"
        subtitle={todayLookup.dayInfo.liturgicalTitle}
      >
        <DailyScriptureStep
          key={dateKey}
          scripture={resolvedReadings.apostle}
          secondaryScripture={resolvedReadings.gospel}
          showBreathFormatting={preferences.showBreathFormatting}
          showPastoralRemarks={preferences.showPastoralRemarks}
        />
      </BottomSheet>

      {/* Настройки шрифта и темы */}
      <BottomSheet
        open={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        title="Вид текста"
        subtitle="Размер шрифта и тема экрана для комфортного чтения в храме"
      >
        <div className="space-y-5">
          <section className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Размер шрифта
            </p>
            <div
              role="radiogroup"
              aria-label="Размер шрифта"
              className="flex flex-wrap gap-1.5"
            >
              {FONT_SIZE_OPTIONS.map((option) => {
                const active = preferences.fontSize === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() =>
                      dispatch({
                        type: 'UPDATE_PREFERENCES',
                        patch: { fontSize: option.value },
                      })
                    }
                    className={[
                      'rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                      active
                        ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--text-primary)] ring-1 ring-[var(--accent-ochre)]'
                        : 'border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                    ].join(' ')}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Тема экрана
            </p>
            <div className="grid grid-cols-2 gap-2">
              {THEME_OPTIONS.map((theme) => {
                const active = preferences.theme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: 'UPDATE_PREFERENCES',
                        patch: { theme: theme.id },
                      })
                    }
                    className={[
                      'flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer',
                      active
                        ? 'border-[var(--accent-ochre)] ring-1 ring-[var(--accent-ochre)]'
                        : 'border-[var(--border-soft)]',
                    ].join(' ')}
                    style={
                      theme.isAuto
                        ? {
                            background:
                              'linear-gradient(110deg, #F7F0E1 52%, #171512 52%)',
                            color: '#262019',
                          }
                        : { backgroundColor: theme.bg, color: theme.ink }
                    }
                  >
                    <span
                      className={
                        theme.isAuto
                          ? 'rounded-md bg-[#F7F0E1]/90 px-1.5 py-0.5 text-[#262019]'
                          : ''
                      }
                    >
                      {theme.label}
                    </span>
                    {active && (
                      <CheckIcon
                        className={[
                          'h-3.5 w-3.5',
                          theme.isAuto ? 'text-[#E7DFD2]' : '',
                        ].join(' ')}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </BottomSheet>
    </div>
  );
}
