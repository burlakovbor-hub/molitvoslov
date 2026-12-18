import { useState } from 'react';
import type {
  CommunionEncounterGospel,
  CommunionPrepLevel,
  ConfessionTopicCategory,
  PrayerItem,
  PsalmEntry,
} from '../types';
import {
  COMMUNION_ENCOUNTER_GOSPELS,
  COMMUNION_PRAYERS,
  COMMUNION_PREP_RULES,
  COMMUNION_THANKSGIVING,
  CONFESSION_CATEGORY_LABELS,
  CONFESSION_QUESTIONS,
  getCommunionCirclePosition,
  getCommunionPsalmNote,
  getRotatedCommunionPrayers,
  loadCommunionCircleIndex,
  saveCommunionCircleIndex,
  THANKSGIVING_PRAYERS,
} from '../data/communion';
import { PSALMS_BY_ID } from '../data/psalms';
import { useAppStore } from '../store';
import { useBackButtonHandler } from '../services/nativeBridge';
import {
  Badge,
  BookOpenIcon,
  Button,
  Card,
  ChaliceIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CompassIcon,
  FlameIcon,
  HeartIcon,
  HomeIcon,
  PlayIcon,
  PlusIcon,
  RotateCcwIcon,
  RubricLabel,
  SegmentedControl,
  TrashIcon,
} from '../components/ui';
import type { CommunionFlowLaunchRequest } from '../components/communion/CommunionFlowView';
import {
  BreathTextRenderer,
  PastoralRemarkCallout,
} from '../components/prayer/BreathTextRenderer';
import {
  SectionGuideCard,
  SectionGuideTrigger,
} from '../components/guide/SectionGuideCard';

type CommunionTab = 'prep' | 'confession' | 'liturgy' | 'thanksgiving';

type ReadingTarget =
  | { kind: 'gospel'; gospel: CommunionEncounterGospel }
  | { kind: 'psalm'; psalm: PsalmEntry }
  | { kind: 'prayer'; prayer: PrayerItem };

const COMMUNION_TABS: { value: CommunionTab; label: string }[] = [
  { value: 'prep', label: 'Подготовка' },
  { value: 'confession', label: 'Исповедь' },
  { value: 'liturgy', label: 'Литургия' },
  { value: 'thanksgiving', label: 'После' },
];

const LITURGY_QUICK_JUMPS: { id: string; label: string; hint: string }[] = [
  {
    id: 'third_antiphon_and_small_entrance',
    label: 'Малый вход',
    hint: 'Блаженства и «Премудрость, прости»',
  },
  {
    id: 'readings_prokeimenon_apostle_gospel',
    label: 'Апостол и Евангелие',
    hint: 'С сегодняшними чтениями дня',
  },
  {
    id: 'cherubic_and_great_entrance',
    label: 'Херувимская и Великий вход',
    hint: '«Иже Херувимы» и перенесение даров',
  },
  {
    id: 'kiss_of_peace_and_creed',
    label: 'Символ веры',
    hint: '«Возлюбим друг друга» и «Верую»',
  },
  {
    id: 'anaphora',
    label: 'Анафора',
    hint: '«Милость мира», «Тебе поем», «Достойно есть»',
  },
  {
    id: 'holy_things_and_communion',
    label: 'Причащение',
    hint: '«Святая святым» и «Верую, Господи»',
  },
];

const PREP_LEVEL_OPTIONS: { value: CommunionPrepLevel; label: string }[] = [
  { value: 'quiet_encounter', label: 'Тихая (~10 мин)' },
  { value: 'deep_encounter', label: 'Глубокая (~20 мин)' },
];

const CONFESSION_CATEGORIES: ConfessionTopicCategory[] = [
  'god_and_prayer',
  'neighbors_and_love',
  'self_and_honesty',
  'work_and_world',
  'wounds_and_struggles',
];

interface CommunionPageProps {
  onGoHome?: () => void;
  onStartCommunionFlow?: (request: CommunionFlowLaunchRequest) => void;
  onStartThanksgivingFlow?: () => void;
  onOpenLiturgy?: (sectionId?: string) => void;
  onOpenFamilyCommunion?: () => void;
}

export function CommunionPage({
  onGoHome,
  onStartCommunionFlow,
  onStartThanksgivingFlow,
  onOpenLiturgy,
  onOpenFamilyCommunion,
}: CommunionPageProps) {
  const { state, dispatch } = useAppStore();
  const { communionPrepLevel, showBreathFormatting, showPastoralRemarks } =
    state.preferences;

  const [activeTab, setActiveTab] = useState<CommunionTab>('prep');
  const [circleIndex, setCircleIndex] = useState<number>(() =>
    loadCommunionCircleIndex(),
  );
  const [selectedGospelIndex, setSelectedGospelIndex] = useState<number>(
    () =>
      ((circleIndex % COMMUNION_ENCOUNTER_GOSPELS.length) +
        COMMUNION_ENCOUNTER_GOSPELS.length) %
      COMMUNION_ENCOUNTER_GOSPELS.length,
  );
  const [isTocOpen, setIsTocOpen] = useState(false);
  const [isThreeThingsOpen, setIsThreeThingsOpen] = useState(false);
  const [isThanksTocOpen, setIsThanksTocOpen] = useState(false);
  const [readingTarget, setReadingTarget] = useState<ReadingTarget | null>(null);
  const [confessionCategory, setConfessionCategory] =
    useState<ConfessionTopicCategory>('god_and_prayer');
  const [confirmClearDraft, setConfirmClearDraft] = useState(false);

  useBackButtonHandler(Boolean(readingTarget), () => setReadingTarget(null));

  const activeRule =
    COMMUNION_PREP_RULES[communionPrepLevel] ?? COMMUNION_PREP_RULES.quiet_encounter;
  const activeGospel =
    COMMUNION_ENCOUNTER_GOSPELS[selectedGospelIndex] ??
    COMMUNION_ENCOUNTER_GOSPELS[0];
  const rotatedPrayerIds = getRotatedCommunionPrayers(
    activeRule.level,
    circleIndex,
  );
  const circlePosition = getCommunionCirclePosition(
    activeRule.level,
    circleIndex,
  );

  const handleNextCircle = () => {
    const nextIndex = circleIndex + 1;
    setCircleIndex(nextIndex);
    saveCommunionCircleIndex(nextIndex);
    setSelectedGospelIndex(nextIndex % COMMUNION_ENCOUNTER_GOSPELS.length);
  };

  // Экран чтения Евангелия о Встрече, псалма или молитвы
  if (readingTarget) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setReadingTarget(null)}
            className="-ml-2"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            {readingTarget.kind === 'prayer' &&
            readingTarget.prayer.category === 'communion_thanksgiving'
              ? 'К благодарственным'
              : 'К подготовке'}
          </Button>

          <div className="flex items-center gap-2">
            {readingTarget.kind === 'gospel' && (
              <Badge tone="slate">{readingTarget.gospel.reference}</Badge>
            )}
            {readingTarget.kind === 'psalm' && (() => {
              const isFav = state.favoritePsalmIds.includes(readingTarget.psalm.id);
              return (
                <button
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: 'TOGGLE_FAVORITE_PSALM',
                      psalmId: readingTarget.psalm.id,
                    })
                  }
                  aria-label={isFav ? 'Убрать из избранного' : 'В избранное'}
                  className={[
                    'flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer',
                    isFav
                      ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-muted)]',
                  ].join(' ')}
                >
                  <HeartIcon className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                </button>
              );
            })()}
            {readingTarget.kind === 'prayer' && (() => {
              const isFav = state.favoritePrayerIds.includes(readingTarget.prayer.id);
              return (
                <button
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: 'TOGGLE_FAVORITE_PRAYER',
                      prayerId: readingTarget.prayer.id,
                    })
                  }
                  aria-label={isFav ? 'Убрать из избранного' : 'В избранное'}
                  className={[
                    'flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer',
                    isFav
                      ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-muted)]',
                  ].join(' ')}
                >
                  <HeartIcon className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                </button>
              );
            })()}
            {onGoHome && (
              <button
                type="button"
                onClick={() => {
                  setReadingTarget(null);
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
          {readingTarget.kind === 'gospel' && (
            <div className="space-y-4">
              <header className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <RubricLabel>Евангелие о Встрече</RubricLabel>
                  <span className="text-xs text-[var(--text-muted)]">
                    {readingTarget.gospel.bookTitle}
                  </span>
                </div>
                <h1 className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)]">
                  {readingTarget.gospel.title}
                </h1>
              </header>

              <Card tone="ochre" variant="stone" padding="sm">
                <div className="space-y-1 px-0.5">
                  <RubricLabel>О чём это перед Чашей</RubricLabel>
                  <p className="text-[13px] leading-relaxed text-[var(--text-primary)]">
                    {readingTarget.gospel.beforeChaliceNote}
                  </p>
                </div>
              </Card>

              <BreathTextRenderer
                stanzas={readingTarget.gospel.stanzas}
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
                dropCap
              />
            </div>
          )}

          {readingTarget.kind === 'psalm' && (() => {
            const eucharisticNote = getCommunionPsalmNote(readingTarget.psalm.id);
            return (
              <div className="space-y-4">
                <header className="space-y-1">
                  <RubricLabel>
                    Псалом {readingTarget.psalm.numberLxx}
                  </RubricLabel>
                  <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                    {readingTarget.psalm.title.ru}
                  </h1>
                </header>

                {eucharisticNote && (
                  <Card tone="ochre" variant="stone" padding="sm">
                    <div className="space-y-1.5 px-0.5">
                      <RubricLabel>
                        Почему этот псалом перед Причастием
                      </RubricLabel>
                      <p className="text-[13px] leading-relaxed text-[var(--text-primary)]">
                        {eucharisticNote}
                      </p>
                    </div>
                  </Card>
                )}

                <BreathTextRenderer
                  stanzas={readingTarget.psalm.stanzas}
                  showBreathFormatting={showBreathFormatting}
                  showPastoralRemarks={showPastoralRemarks}
                  dropCap
                />
              </div>
            );
          })()}

          {readingTarget.kind === 'prayer' && (
            <div className="space-y-4">
              <header className="space-y-1">
                <RubricLabel>
                  {readingTarget.prayer.category === 'communion_thanksgiving'
                    ? 'Благодарственная молитва'
                    : 'Молитва ко Причастию'}
                </RubricLabel>
                <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                  {readingTarget.prayer.title.ru}
                </h1>
                {readingTarget.prayer.author && (
                  <p className="text-xs text-[var(--text-muted)]">
                    {readingTarget.prayer.author}
                  </p>
                )}
              </header>
              {showPastoralRemarks && readingTarget.prayer.introRemark && (
                <PastoralRemarkCallout remark={readingTarget.prayer.introRemark} />
              )}
              <BreathTextRenderer
                stanzas={readingTarget.prayer.stanzas}
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
                dropCap
              />
            </div>
          )}
        </div>

        {readingTarget.kind === 'gospel' && (
          <div className="flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const nextIdx =
                  (selectedGospelIndex + 1) % COMMUNION_ENCOUNTER_GOSPELS.length;
                setSelectedGospelIndex(nextIdx);
                setReadingTarget({
                  kind: 'gospel',
                  gospel: COMMUNION_ENCOUNTER_GOSPELS[nextIdx],
                });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Следующее Евангелие о Встрече
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ChaliceIcon className="h-5 w-5 shrink-0 text-[var(--accent-rubric)]" />
          <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
            Ко Святому Причащению
          </h1>
        </div>
        <SectionGuideTrigger
          id="communion"
          label="О подготовке ко Причастию"
        />
      </div>

      <SectionGuideCard
        id="communion"
        title="Тихая подготовка ко Встрече, а не экзамен"
        body="Молитвы перед Причастием — это не «билет на вход» и не экзамен на вычитанность, а тихая настройка сердца перед Встречей со Христом. Это самостоятельная, достаточная подготовка сердца — её не нужно дополнять канонами. Если же вам привычнее и ближе полное правило с канонами, его всегда можно взять вместо этого в любом храмовом молитвослове."
      />

      <SegmentedControl
        ariaLabel="Разделы ко Причастию"
        size="sm"
        options={COMMUNION_TABS}
        value={activeTab}
        onChange={setActiveTab}
      />

      {activeTab === 'prep' && (
        <div className="space-y-4">
          <SegmentedControl
            ariaLabel="Ритм подготовки ко Причастию"
            size="sm"
            options={PREP_LEVEL_OPTIONS}
            value={activeRule.level}
            onChange={(level) =>
              dispatch({
                type: 'UPDATE_PREFERENCES',
                patch: { communionPrepLevel: level },
              })
            }
          />

          <Card tone="ochre" variant="stone" padding="lg">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <RubricLabel>Сквозное правило ко Причастию</RubricLabel>
                  <Badge tone="neutral">~{activeRule.estimatedMinutes} мин</Badge>
                </div>
                <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                  {activeRule.title}
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activeRule.pastoralNote.text}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)]/75 px-3.5 py-2.5 space-y-1 text-xs">
                <p className="font-medium text-[var(--text-primary)]">
                  Тихая пауза → Псалмы ({activeRule.psalmRefs.length}) → Евангелие ({activeGospel.reference}) → Перед Чашей → Молитвы ({rotatedPrayerIds.length}) → Завершение
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Правило проходится сплошняком, одним движением — «По шагам» или «Лентой».
                </p>
              </div>

              <Button
                variant="ochre"
                size="lg"
                fullWidth
                onClick={() =>
                  onStartCommunionFlow?.({
                    level: activeRule.level,
                    gospelIndex: selectedGospelIndex,
                    prayerIds: rotatedPrayerIds,
                  })
                }
              >
                <PlayIcon className="h-4 w-4" />
                Начать правило
              </Button>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)]/70 pt-2.5">
                <span className="text-[11px] text-[var(--text-secondary)]">
                  Круг молитв {circlePosition.current} из {circlePosition.total} · сменяется после правила
                </span>
                <button
                  type="button"
                  onClick={handleNextCircle}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ochre)] cursor-pointer"
                >
                  <RotateCcwIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
                  <span>Другой круг молитв</span>
                </button>
              </div>
            </div>
          </Card>

          {/* Компактное сворачиваемое оглавление для прямого перехода к отдельному тексту */}
          <Card tone="default" padding="none" className="overflow-hidden">
            <button
              type="button"
              onClick={() => setIsTocOpen((prev) => !prev)}
              aria-expanded={isTocOpen}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Оглавление и отдельные чтения
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  Если нужно открыть конкретный псалом, Евангелие или молитву
                </p>
              </div>
              <ChevronDownIcon
                className={[
                  'h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150',
                  isTocOpen ? 'rotate-180' : '',
                ].join(' ')}
              />
            </button>

            {isTocOpen && (
              <div className="space-y-4 border-t border-[var(--border-soft)] px-4 py-4">
                {/* 1. Светлые псалмы */}
                <section className="space-y-2">
                  <RubricLabel>Светлые псалмы ({activeRule.psalmRefs.length})</RubricLabel>
                  <div className="space-y-1.5">
                    {activeRule.psalmRefs.map((ref) => {
                      const psalm = PSALMS_BY_ID[ref.psalmId];
                      if (!psalm) return null;

                      return (
                        <button
                          key={psalm.id}
                          type="button"
                          onClick={() => setReadingTarget({ kind: 'psalm', psalm })}
                          className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]/70 px-3 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                              {psalm.title.ru}
                            </p>
                            {ref.note && (
                              <p className="text-[11px] text-[var(--text-secondary)]">
                                {ref.note}
                              </p>
                            )}
                          </div>
                          <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 2. Евангелие о Встрече */}
                <section className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <RubricLabel>Евангелие о Встрече</RubricLabel>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {selectedGospelIndex + 1} из {COMMUNION_ENCOUNTER_GOSPELS.length}
                    </span>
                  </div>

                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {COMMUNION_ENCOUNTER_GOSPELS.map((gospel, idx) => {
                      const active = idx === selectedGospelIndex;
                      return (
                        <button
                          key={gospel.id}
                          type="button"
                          onClick={() => setSelectedGospelIndex(idx)}
                          className={[
                            'shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                            active
                              ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                              : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
                          ].join(' ')}
                        >
                          {gospel.shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setReadingTarget({ kind: 'gospel', gospel: activeGospel })
                    }
                    className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]/70 px-3 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                        {activeGospel.title}
                      </p>
                      <p className="inline-flex items-center gap-1.5 text-[11px] text-[var(--accent-ochre)]">
                        <BookOpenIcon className="h-3 w-3" />
                        <span>{activeGospel.reference} · открыть отрывок</span>
                      </p>
                    </div>
                    <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  </button>
                </section>

                {/* 3. Молитвы перед Чашей */}
                <section className="space-y-2">
                  <RubricLabel>Молитвы перед Чашей ({rotatedPrayerIds.length})</RubricLabel>
                  <div className="space-y-1.5">
                    {rotatedPrayerIds.map((id) => {
                      const prayer = COMMUNION_PRAYERS[id];
                      if (!prayer) return null;

                      return (
                        <button
                          key={prayer.id}
                          type="button"
                          onClick={() => setReadingTarget({ kind: 'prayer', prayer })}
                          className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]/70 px-3 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                              {prayer.title.ru}
                            </p>
                            {prayer.author && (
                              <p className="text-[11px] text-[var(--text-secondary)]">
                                {prayer.author}
                              </p>
                            )}
                          </div>
                          <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </Card>

          {/* Компактная сворачиваемая памятка «Три главные вещи перед Чашей» */}
          <Card tone="default" variant="stone" padding="none" className="overflow-hidden">
            <button
              type="button"
              onClick={() => setIsThreeThingsOpen((prev) => !prev)}
              aria-expanded={isThreeThingsOpen}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                  Три главные вещи перед Чашей
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Примирение, честная исповедь и трезвый пост
                </p>
              </div>
              <ChevronDownIcon
                className={[
                  'h-4 w-4 shrink-0 text-[var(--accent-ochre)] transition-transform duration-150',
                  isThreeThingsOpen ? 'rotate-180' : '',
                ].join(' ')}
              />
            </button>

            {isThreeThingsOpen && (
              <ol className="space-y-3 border-t border-[var(--border-soft)] px-4 py-3.5">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-rubric-soft)] font-serif text-xs font-semibold text-[var(--accent-rubric)]">
                    1
                  </span>
                  <div className="space-y-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <p className="font-semibold text-[var(--text-primary)]">
                      Примирение с ближними
                    </p>
                    <p>
                      Попросить прощения у тех, кого обидел, и отпустить в сердце
                      обиду на тех, кто ранил тебя.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-rubric-soft)] font-serif text-xs font-semibold text-[var(--accent-rubric)]">
                    2
                  </span>
                  <div className="space-y-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <p className="font-semibold text-[var(--text-primary)]">
                      Честная исповедь в том, что тяготит совесть
                    </p>
                    <p>
                      Назвать перед Богом и священником главное — без
                      самооправдания и без выдуманных длинных списков.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-rubric-soft)] font-serif text-xs font-semibold text-[var(--accent-rubric)]">
                    3
                  </span>
                  <div className="space-y-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <p className="font-semibold text-[var(--text-primary)]">
                      Евхаристический пост как трезвое внимание
                    </p>
                    <p>
                      Воздержание от пищи и питья с полуночи перед Литургией,
                      чтобы прийти собранным ко Встрече. Для детей, беременных,
                      болящих и при приёме необходимых лекарств мера поста мягко
                      ослабляется по силам и совету священника.
                    </p>
                  </div>
                </li>
              </ol>
            )}
          </Card>

          {/* Тихий заметный переход к детскому правилу ко Причастию */}
          {onOpenFamilyCommunion && (
            <button
              type="button"
              onClick={onOpenFamilyCommunion}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--accent-ochre)]/45 bg-[var(--bg-card)] px-4 py-3 text-left transition-colors hover:border-[var(--accent-ochre)] cursor-pointer"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-rubric-soft)] text-[var(--accent-rubric)]">
                  <FlameIcon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block font-serif text-sm font-semibold text-[var(--text-primary)]">
                    Ко Причастию с детьми (3–4 мин)
                  </span>
                  <span className="block text-xs text-[var(--text-secondary)]">
                    Евангельская история, 3 вопроса и короткая детская молитва
                  </span>
                </span>
              </span>
              <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--accent-ochre)]" />
            </button>
          )}

          {/* Уважительная заметка о самостоятельности правила */}
          <aside className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-4 py-3.5">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Это самостоятельная, достаточная подготовка сердца ко Встрече — её
              не нужно дополнять канонами. Если же вам привычнее и ближе полное
              правило с канонами, его всегда можно взять вместо этого в любом
              храмовом молитвослове.
            </p>
          </aside>
        </div>
      )}

      {activeTab === 'confession' && (
        <div className="space-y-5">
          <Card tone="subtle" padding="sm">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Черновик к исповеди хранится{' '}
              <strong className="text-[var(--text-primary)]">
                только на этом устройстве
              </strong>{' '}
              и не отправляется в сеть. После исповеди его можно удалить в один
              клик.
            </p>
          </Card>

          <section className="space-y-3">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {CONFESSION_CATEGORIES.map((category) => {
                const active = confessionCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setConfessionCategory(category)}
                    className={[
                      'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer',
                      active
                        ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                        : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
                    ].join(' ')}
                  >
                    {CONFESSION_CATEGORY_LABELS[category]}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              {CONFESSION_QUESTIONS.filter(
                (q) => q.category === confessionCategory,
              ).map((question) => {
                const alreadyAdded = state.confessionDraft.items.some(
                  (item) => item.questionId === question.id,
                );
                return (
                  <Card key={question.id} tone="default" padding="md">
                    <div className="space-y-2">
                      <p className="font-serif text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                        {question.question}
                      </p>
                      {question.gentleHint && (
                        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                          {question.gentleHint}
                        </p>
                      )}
                      <div className="pt-1">
                        <Button
                          variant={alreadyAdded ? 'ghost' : 'secondary'}
                          size="sm"
                          disabled={alreadyAdded}
                          onClick={() =>
                            dispatch({
                              type: 'ADD_CONFESSION_DRAFT_ITEM',
                              item: {
                                id: `conf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                                text: question.question,
                                questionId: question.id,
                              },
                            })
                          }
                        >
                          {alreadyAdded ? (
                            <>
                              <CheckIcon className="h-3.5 w-3.5" />
                              В черновике
                            </>
                          ) : (
                            <>
                              <PlusIcon className="h-3.5 w-3.5" />
                              В черновик
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          <section className="space-y-3 border-t border-[var(--border-soft)] pt-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                Мой черновик к исповеди
              </h2>
              <Badge tone="neutral">
                {state.confessionDraft.items.length} запис.
              </Badge>
            </div>

            {state.confessionDraft.items.length > 0 && (
              <div className="space-y-2">
                {state.confessionDraft.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-3"
                  >
                    <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                      {item.text}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'REMOVE_CONFESSION_DRAFT_ITEM',
                          id: item.id,
                        })
                      }
                      aria-label="Удалить пункт"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <textarea
              rows={4}
              value={state.confessionDraft.freeNotes}
              onChange={(e) => {
                setConfirmClearDraft(false);
                dispatch({
                  type: 'SET_CONFESSION_FREE_NOTES',
                  freeNotes: e.target.value,
                });
              }}
              placeholder="Свободные заметки для себя: то, что важно назвать честно на исповеди..."
              className="w-full resize-none rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 py-3 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-ochre)]"
            />

            {(state.confessionDraft.items.length > 0 ||
              state.confessionDraft.freeNotes.trim().length > 0) && (
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] p-3">
                {!confirmClearDraft ? (
                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() => setConfirmClearDraft(true)}
                  >
                    <TrashIcon className="h-4 w-4 text-[var(--accent-crisis)]" />
                    Очистить черновик после исповеди
                  </Button>
                ) : (
                  <div className="space-y-2.5">
                    <p className="text-xs text-[var(--text-primary)]">
                      Удалить все пункты и заметки черновика?
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="crisis"
                        size="sm"
                        fullWidth
                        onClick={() => {
                          dispatch({ type: 'CLEAR_CONFESSION_DRAFT' });
                          setConfirmClearDraft(false);
                        }}
                      >
                        Да, очистить
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        fullWidth
                        onClick={() => setConfirmClearDraft(false)}
                      >
                        Отмена
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'liturgy' && (
        <div className="space-y-4">
          <Card tone="ochre" variant="stone" padding="lg">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <RubricLabel>Божественная литургия</RubricLabel>
                  <Badge tone="neutral">ЦСЯ · Рус · Столбиками</Badge>
                </div>
                <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                  Следить за Литургией в храме
                </h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Полный текст Божественной литургии святителя Иоанна Златоуста
                  с историко-литургическими пояснениями, тайными молитвами
                  алтаря, словарём сложных слов и сегодняшними чтениями Писания.
                </p>
              </div>

              <Button
                variant="ochre"
                size="lg"
                fullWidth
                onClick={() => onOpenLiturgy?.()}
              >
                <ChaliceIcon className="h-4 w-4" />
                Открыть Литургию с начала
              </Button>
            </div>
          </Card>

          <section className="space-y-2">
            <div className="flex items-center gap-1.5 px-0.5">
              <CompassIcon className="h-3.5 w-3.5 text-[var(--accent-rubric)]" />
              <RubricLabel>Быстрый переход к моменту службы</RubricLabel>
            </div>

            <div className="space-y-1.5">
              {LITURGY_QUICK_JUMPS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenLiturgy?.(item.id)}
                  className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {item.hint}
                    </p>
                  </div>
                  <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'thanksgiving' && (
        <div className="space-y-4">
          <Card tone="ochre" variant="stone" padding="lg">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <RubricLabel>Сквозное благодарственное правило</RubricLabel>
                  <Badge tone="neutral">
                    {COMMUNION_THANKSGIVING.estimatedMinutes.min}–
                    {COMMUNION_THANKSGIVING.estimatedMinutes.max} мин
                  </Badge>
                </div>
                <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                  {COMMUNION_THANKSGIVING.title.ru}
                </h2>
                {COMMUNION_THANKSGIVING.introRemark && (
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {COMMUNION_THANKSGIVING.introRemark.text}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)]/75 px-3.5 py-2.5 space-y-1 text-xs">
                <p className="font-medium text-[var(--text-primary)]">
                  Тишина (1 мин) → Благодарственные молитвы ({COMMUNION_THANKSGIVING.prayerIds.length}) → После Чаши → Завершение
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Спокойный поток чтения на папирусе — «По шагам» или «Лентой», с тишиной и вопросами к сердцу.
                </p>
              </div>

              <Button
                variant="ochre"
                size="lg"
                fullWidth
                onClick={() => onStartThanksgivingFlow?.()}
              >
                <PlayIcon className="h-4 w-4" />
                Начать благодарственное правило
              </Button>
            </div>
          </Card>

          {/* Компактное сворачиваемое оглавление отдельных благодарственных молитв */}
          <Card tone="default" padding="none" className="overflow-hidden">
            <button
              type="button"
              onClick={() => setIsThanksTocOpen((prev) => !prev)}
              aria-expanded={isThanksTocOpen}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Оглавление благодарственных молитв
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  Если нужно открыть отдельную молитву после Причастия
                </p>
              </div>
              <ChevronDownIcon
                className={[
                  'h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150',
                  isThanksTocOpen ? 'rotate-180' : '',
                ].join(' ')}
              />
            </button>

            {isThanksTocOpen && (
              <div className="space-y-1.5 border-t border-[var(--border-soft)] px-4 py-3.5">
                {COMMUNION_THANKSGIVING.prayerIds.map((prayerId) => {
                  const prayer = THANKSGIVING_PRAYERS[prayerId];
                  if (!prayer) return null;

                  return (
                    <button
                      key={prayer.id}
                      type="button"
                      onClick={() => setReadingTarget({ kind: 'prayer', prayer })}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]/70 px-3 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                          {prayer.title.ru}
                        </p>
                        {prayer.author && (
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {prayer.author}
                          </p>
                        )}
                      </div>
                      <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
