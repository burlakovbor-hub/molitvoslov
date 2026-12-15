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
  getRotatedCommunionPrayers,
  loadOrAdvanceCommunionRotation,
  saveCommunionRotationStep,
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
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  HomeIcon,
  MessageCircleIcon,
  PlusIcon,
  RotateCcwIcon,
  SegmentedControl,
  TrashIcon,
} from '../components/ui';
import {
  BreathTextRenderer,
  PastoralRemarkCallout,
} from '../components/prayer/BreathTextRenderer';
import { HistoricalContextBox } from '../components/prayer/HistoricalContextBox';
import {
  SectionGuideCard,
  SectionGuideTrigger,
} from '../components/guide/SectionGuideCard';

type CommunionTab = 'prep' | 'confession' | 'thanksgiving';

type ReadingTarget =
  | { kind: 'gospel'; gospel: CommunionEncounterGospel }
  | { kind: 'psalm'; psalm: PsalmEntry }
  | { kind: 'prayer'; prayer: PrayerItem };

const COMMUNION_TABS: { value: CommunionTab; label: string }[] = [
  { value: 'prep', label: 'Подготовка' },
  { value: 'confession', label: 'К исповеди' },
  { value: 'thanksgiving', label: 'После Причастия' },
];

const PREP_LEVEL_OPTIONS: { value: CommunionPrepLevel; label: string }[] = [
  { value: 'quiet_encounter', label: 'Тихая встреча (~10 мин)' },
  { value: 'deep_encounter', label: 'Глубокая встреча (~20 мин)' },
];

const CONFESSION_CATEGORIES: ConfessionTopicCategory[] = [
  'god_and_prayer',
  'neighbors_and_love',
  'self_and_honesty',
  'work_and_world',
  'wounds_and_struggles',
];

const ENCOUNTER_PAUSE_EXAMPLES = [
  '«Господи, я иду к Тебе не с заслугами, а с тем, что сейчас на сердце — с усталостью, тревогами и надеждой…»',
  '«Христе, войди в мой дом, как Ты вошёл к Закхею, и исцели то, с чем я не справляюсь сам…»',
];

interface CommunionPageProps {
  onGoHome?: () => void;
}

export function CommunionPage({ onGoHome }: CommunionPageProps) {
  const { state, dispatch } = useAppStore();
  const { communionPrepLevel, showBreathFormatting, showPastoralRemarks } =
    state.preferences;

  const [activeTab, setActiveTab] = useState<CommunionTab>('prep');
  const [rotationStep, setRotationStep] = useState<number>(() =>
    loadOrAdvanceCommunionRotation(),
  );
  const [selectedGospelIndex, setSelectedGospelIndex] = useState<number>(
    () =>
      ((rotationStep % COMMUNION_ENCOUNTER_GOSPELS.length) +
        COMMUNION_ENCOUNTER_GOSPELS.length) %
      COMMUNION_ENCOUNTER_GOSPELS.length,
  );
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
    rotationStep,
  );

  const handleManualRotate = () => {
    const nextStep = rotationStep + 1;
    setRotationStep(nextStep);
    saveCommunionRotationStep(nextStep);
    setSelectedGospelIndex(nextStep % COMMUNION_ENCOUNTER_GOSPELS.length);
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
            К подготовке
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

        <Card tone="default" padding="lg">
          {readingTarget.kind === 'gospel' && (
            <div className="space-y-4">
              <header className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="ochre">Евангелие о Встрече</Badge>
                  <span className="text-xs text-[var(--text-muted)]">
                    {readingTarget.gospel.bookTitle}
                  </span>
                </div>
                <h1 className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)]">
                  {readingTarget.gospel.title}
                </h1>
              </header>

              <aside className="rounded-xl border border-[var(--border-soft)] bg-[var(--accent-ochre-soft)]/60 px-3.5 py-3 space-y-1">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
                  О чём это перед Чашей
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                  {readingTarget.gospel.beforeChaliceNote}
                </p>
              </aside>

              <BreathTextRenderer
                stanzas={readingTarget.gospel.stanzas}
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
              />
            </div>
          )}

          {readingTarget.kind === 'psalm' && (
            <div className="space-y-4">
              <Badge tone="ochre">
                Псалтирь · Пс. {readingTarget.psalm.numberLxx}
              </Badge>
              <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                {readingTarget.psalm.title.ru}
              </h1>
              {readingTarget.psalm.athanasiusNote && (
                <aside className="rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                  {readingTarget.psalm.athanasiusNote}
                </aside>
              )}
              <BreathTextRenderer
                stanzas={readingTarget.psalm.stanzas}
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
              />
              {readingTarget.psalm.historicalContext && (
                <HistoricalContextBox text={readingTarget.psalm.historicalContext} />
              )}
            </div>
          )}

          {readingTarget.kind === 'prayer' && (
            <div className="space-y-4">
              {readingTarget.prayer.author && (
                <Badge tone="ochre">{readingTarget.prayer.author}</Badge>
              )}
              <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                {readingTarget.prayer.title.ru}
              </h1>
              {showPastoralRemarks && readingTarget.prayer.introRemark && (
                <PastoralRemarkCallout remark={readingTarget.prayer.introRemark} />
              )}
              <BreathTextRenderer
                stanzas={readingTarget.prayer.stanzas}
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
              />
            </div>
          )}
        </Card>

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
        <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
          Ко Святому Причащению
        </h1>
        <SectionGuideTrigger
          id="communion"
          label="О подготовке ко Причастию"
        />
      </div>

      <SectionGuideCard
        id="communion"
        title="Тихая подготовка ко Встрече, а не экзамен"
        body="Молитвы перед Причастием — это не «билет на вход» и не экзамен на вычитанность, а тихая настройка сердца перед Встречей со Христом. Лучше неспешно и с пониманием прожить Евангелие, светлый псалом и несколько молитв, чем в тревоге пробежать глазами длинный текст. А если душа просит привычного полного последования и канонов — их всегда можно взять в любом храмовом молитвослове."
      />

      <SegmentedControl
        ariaLabel="Разделы ко Причастию"
        options={COMMUNION_TABS}
        value={activeTab}
        onChange={setActiveTab}
      />

      {activeTab === 'prep' && (
        <div className="space-y-5">
          <div className="space-y-2">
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
            <Card tone="ochre" padding="md">
              <div className="space-y-2.5">
                <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                  {activeRule.pastoralNote.text}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)]/70 pt-2">
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    Евангелие и молитвы обновляются автоматически
                  </span>
                  <button
                    type="button"
                    onClick={handleManualRotate}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ochre)] cursor-pointer"
                  >
                    <RotateCcwIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
                    <span>Сменить чтение / Другие молитвы</span>
                  </button>
                </div>
              </div>
            </Card>
          </div>

          {/* 1. Евангелие о Встрече (5 отрывков) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                1. Евангелие о Встрече
              </p>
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
                      'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                      active
                        ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                        : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
                    ].join(' ')}
                  >
                    {gospel.shortLabel}
                  </button>
                );
              })}
            </div>

            <Card
              tone="default"
              padding="md"
              interactive
              onClick={() =>
                setReadingTarget({ kind: 'gospel', gospel: activeGospel })
              }
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone="slate">{activeGospel.reference}</Badge>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {activeGospel.bookTitle}
                      </span>
                    </div>
                    <h2 className="font-serif text-base font-semibold leading-snug text-[var(--text-primary)]">
                      {activeGospel.title}
                    </h2>
                  </div>
                  <ChevronRightIcon className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                </div>

                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activeGospel.beforeChaliceNote}
                </p>

                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-ochre)]">
                  <BookOpenIcon className="h-3.5 w-3.5" />
                  Читать отрывок
                </span>
              </div>
            </Card>
          </section>

          {/* 2. Светлые псалмы */}
          <section className="space-y-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                2. Светлые псалмы
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                {activeRule.psalmHint}
              </p>
            </div>

            <div className="space-y-2">
              {activeRule.psalmRefs.map((ref) => {
                const psalm = PSALMS_BY_ID[ref.psalmId];
                if (!psalm) return null;

                return (
                  <Card
                    key={psalm.id}
                    tone="default"
                    padding="sm"
                    interactive
                    onClick={() => setReadingTarget({ kind: 'psalm', psalm })}
                  >
                    <div className="flex items-center justify-between gap-2 px-1 py-0.5">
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
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          {/* 3. Молитвы перед Чашей */}
          <section className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              3. Молитвы перед Чашей
            </p>

            <div className="space-y-2">
              {rotatedPrayerIds.map((id) => {
                const prayer = COMMUNION_PRAYERS[id];
                if (!prayer) return null;

                return (
                  <Card
                    key={prayer.id}
                    tone="default"
                    padding="sm"
                    interactive
                    onClick={() => setReadingTarget({ kind: 'prayer', prayer })}
                  >
                    <div className="flex items-center justify-between gap-2 px-1 py-0.5">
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
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          {/* 4. Тихая пауза «С чем я иду ко Христу» */}
          <section className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              4. Тихая пауза
            </p>
            <Card tone="subtle" padding="md">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                  <MessageCircleIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
                  <span>С чем я иду ко Христу</span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Остановись на минуту перед сном или утром перед Литургией и
                  скажи Христу своими словами — вслух или про себя — с чем ты
                  приходишь к Его Чаше.
                </p>
                <div className="space-y-1.5 border-t border-[var(--border-soft)] pt-2">
                  {ENCOUNTER_PAUSE_EXAMPLES.map((example, idx) => (
                    <p
                      key={idx}
                      className="font-serif text-xs italic leading-relaxed text-[var(--text-primary)]"
                    >
                      {example}
                    </p>
                  ))}
                </div>
              </div>
            </Card>
          </section>

          {/* Уважительная заметка о храмовом молитвослове */}
          <aside className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-4 py-3.5">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Если ваша душа просит традиционного полного Последования и канонов
              ко Святому Причащению — они всегда есть в любом храмовом
              молитвослове. Этот раздел не отменяет их, а помогает подготовиться
              сердцем к живой Встрече.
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

      {activeTab === 'thanksgiving' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
              {COMMUNION_THANKSGIVING.title.ru}
            </h2>
            <Badge tone="ochre">
              {COMMUNION_THANKSGIVING.estimatedMinutes.min}–
              {COMMUNION_THANKSGIVING.estimatedMinutes.max} мин
            </Badge>
          </div>

          {showPastoralRemarks && COMMUNION_THANKSGIVING.introRemark && (
            <PastoralRemarkCallout remark={COMMUNION_THANKSGIVING.introRemark} />
          )}

          {COMMUNION_THANKSGIVING.prayerIds.map((prayerId) => {
            const prayer = THANKSGIVING_PRAYERS[prayerId];
            if (!prayer) return null;
            return (
              <Card key={prayer.id} tone="default" padding="lg">
                <div className="space-y-3">
                  <div className="space-y-0.5">
                    <h3 className="font-serif text-base font-semibold text-[var(--text-primary)]">
                      {prayer.title.ru}
                    </h3>
                    {prayer.author && (
                      <p className="text-xs text-[var(--text-muted)]">
                        {prayer.author}
                      </p>
                    )}
                  </div>

                  <BreathTextRenderer
                    stanzas={prayer.stanzas}
                    showBreathFormatting={showBreathFormatting}
                    showPastoralRemarks={showPastoralRemarks}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
