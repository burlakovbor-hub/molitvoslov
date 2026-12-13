import { useState } from 'react';
import type {
  CommunionCanon,
  CommunionPrepLevel,
  ConfessionTopicCategory,
  GlossaryEntry,
  PrayerItem,
  PsalmEntry,
} from '../types';
import {
  COMMUNION_ANCHOR_PRAYER_ID,
  COMMUNION_CANONS,
  COMMUNION_CANON_ORDER,
  COMMUNION_PRAYERS,
  COMMUNION_PRAYER_CIRCLES,
  COMMUNION_PRAYER_ORDER,
  COMMUNION_PREP_RULES,
  COMMUNION_THANKSGIVING,
  CONFESSION_CATEGORY_LABELS,
  CONFESSION_QUESTIONS,
  THANKSGIVING_PRAYERS,
  getActiveCommunionCanonId,
  getCommunionCircle,
  getCommunionPrayerIdsForCircle,
} from '../data/communion';
import { GLOSSARY } from '../data/glossary';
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
  PlusIcon,
  RotateCcwIcon,
  SegmentedControl,
  TrashIcon,
} from '../components/ui';
import {
  BreathTextRenderer,
  PastoralRemarkCallout,
} from '../components/prayer/BreathTextRenderer';
import { GlossaryEntrySheet } from '../components/prayer/GlossaryEntrySheet';
import { CanonReader } from '../components/communion/CanonReader';

type CommunionTab = 'prep' | 'confession' | 'thanksgiving';

type ReadingTarget =
  | { kind: 'psalm'; itemKey: string; psalm: PsalmEntry }
  | { kind: 'prayer'; itemKey: string; prayer: PrayerItem }
  | { kind: 'canon'; itemKey: string; canon: CommunionCanon };

const COMMUNION_TABS: { value: CommunionTab; label: string }[] = [
  { value: 'prep', label: 'Подготовка' },
  { value: 'confession', label: 'К исповеди' },
  { value: 'thanksgiving', label: 'Благодарственные' },
];

const PREP_LEVEL_OPTIONS: { value: CommunionPrepLevel; label: string }[] = [
  { value: 'short_frequent', label: 'Краткий' },
  { value: 'full_meaningful', label: 'Полный' },
  { value: 'extended_with_canons', label: 'С каноном' },
];

const CONFESSION_CATEGORIES: ConfessionTopicCategory[] = [
  'god_and_prayer',
  'neighbors_and_love',
  'self_and_honesty',
  'work_and_world',
  'wounds_and_struggles',
];

export function CommunionPage() {
  const { state, dispatch } = useAppStore();
  const {
    language,
    communionPrepLevel,
    showBreathFormatting,
    showPastoralRemarks,
    highlightCslGlossaryWords,
  } = state.preferences;

  const [activeTab, setActiveTab] = useState<CommunionTab>('prep');
  const [readingTarget, setReadingTarget] = useState<ReadingTarget | null>(null);
  const [showAllPrayersCatalog, setShowAllPrayersCatalog] = useState(false);
  const [confessionCategory, setConfessionCategory] =
    useState<ConfessionTopicCategory>('god_and_prayer');
  const [confirmClearDraft, setConfirmClearDraft] = useState(false);
  const [glossaryEntry, setGlossaryEntry] = useState<GlossaryEntry | null>(null);

  useBackButtonHandler(Boolean(readingTarget), () => setReadingTarget(null));
  useBackButtonHandler(
    activeTab === 'prep' && showAllPrayersCatalog && !readingTarget,
    () => setShowAllPrayersCatalog(false),
  );

  const activeRule = COMMUNION_PREP_RULES[communionPrepLevel];
  const activeCircle = getCommunionCircle(state.communionPrayerCircleIndex);
  const activePrayerIds = getCommunionPrayerIdsForCircle(
    communionPrepLevel,
    state.communionPrayerCircleIndex,
  );
  const activePrayerSet = new Set(activePrayerIds);
  const checkedSet = new Set(state.communionCheckedItemIds);

  const activeCanonIds = activeRule.canonIds ?? [];
  const activeCanonId =
    activeCanonIds.length > 0
      ? getActiveCommunionCanonId(
          state.communionPrayerCircleIndex,
          state.communionCanonOffset,
        )
      : null;
  const activeCanon = activeCanonId ? COMMUNION_CANONS[activeCanonId] : null;
  const activeCanonNumber = activeCanonId
    ? COMMUNION_CANON_ORDER.indexOf(activeCanonId) + 1
    : 1;

  const ruleItemKeys = [
    ...(activeCanon ? [`canon:${activeCanon.id}`] : []),
    ...activeRule.psalmRefs.map((ref) => `psalm:${ref.psalmId}`),
    ...activePrayerIds.map((id) => `prayer:${id}`),
  ];
  const completedCount = ruleItemKeys.filter((key) => checkedSet.has(key)).length;

  // Экран чтения канона, псалма или молитвы подготовки
  if (readingTarget) {
    const isChecked = checkedSet.has(readingTarget.itemKey);

    if (readingTarget.kind === 'canon') {
      return (
        <>
          <CanonReader
            canon={readingTarget.canon}
            language={language}
            showBreathFormatting={showBreathFormatting}
            showPastoralRemarks={showPastoralRemarks}
            highlightCslGlossaryWords={highlightCslGlossaryWords}
            isChecked={isChecked}
            onToggleChecked={() =>
              dispatch({
                type: 'TOGGLE_COMMUNION_CHECKED_ITEM',
                itemId: readingTarget.itemKey,
              })
            }
            onBack={() => setReadingTarget(null)}
            onSelectGlossaryEntry={setGlossaryEntry}
          />
          <GlossaryEntrySheet
            entry={glossaryEntry}
            onClose={() => setGlossaryEntry(null)}
          />
        </>
      );
    }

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
            {showAllPrayersCatalog ? 'Ко всем молитвам' : 'К правилу подготовки'}
          </Button>

          <Button
            variant={isChecked ? 'ochre' : 'secondary'}
            size="sm"
            onClick={() =>
              dispatch({
                type: 'TOGGLE_COMMUNION_CHECKED_ITEM',
                itemId: readingTarget.itemKey,
              })
            }
          >
            <CheckIcon className="h-3.5 w-3.5" />
            {isChecked ? 'Прочитано' : 'Отметить'}
          </Button>
        </div>

        <Card tone="default" padding="lg">
          {readingTarget.kind === 'psalm' ? (
            <div className="space-y-4">
              <Badge tone="ochre">
                Псалтирь · Пс. {readingTarget.psalm.numberLxx}
              </Badge>
              <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                {readingTarget.psalm.title[language]}
              </h1>
              {readingTarget.psalm.athanasiusNote && (
                <aside className="rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                  {readingTarget.psalm.athanasiusNote}
                </aside>
              )}
              <BreathTextRenderer
                stanzas={readingTarget.psalm.stanzas}
                language={language}
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
                highlightCslGlossaryWords={highlightCslGlossaryWords}
                glossary={GLOSSARY}
                onSelectGlossaryEntry={setGlossaryEntry}
              />
            </div>
          ) : (
            <div className="space-y-4">
              {readingTarget.prayer.author && (
                <Badge tone="ochre">{readingTarget.prayer.author}</Badge>
              )}
              <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                {readingTarget.prayer.title[language]}
              </h1>
              {showPastoralRemarks && readingTarget.prayer.introRemark && (
                <PastoralRemarkCallout remark={readingTarget.prayer.introRemark} />
              )}
              <BreathTextRenderer
                stanzas={readingTarget.prayer.stanzas}
                language={language}
                showBreathFormatting={showBreathFormatting}
                showPastoralRemarks={showPastoralRemarks}
                highlightCslGlossaryWords={highlightCslGlossaryWords}
                glossary={GLOSSARY}
                onSelectGlossaryEntry={setGlossaryEntry}
              />
            </div>
          )}
        </Card>

        <GlossaryEntrySheet
          entry={glossaryEntry}
          onClose={() => setGlossaryEntry(null)}
        />
      </div>
    );
  }

  // Полный каталог всех 19 молитв ко Причастию
  if (activeTab === 'prep' && showAllPrayersCatalog) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAllPrayersCatalog(false)}
            className="-ml-2"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            К правилу подготовки
          </Button>
          <Badge tone="ochre">
            Всего: {COMMUNION_PRAYER_ORDER.length}
          </Badge>
        </div>

        <div className="space-y-1">
          <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
            Все молитвы ко Святому Причащению
          </h1>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Полный пул из {COMMUNION_PRAYER_ORDER.length} молитв, из которых
            формируются 3 подвижных круга подготовки. Можно открыть любую
            молитву напрямую.
          </p>
        </div>

        <div className="space-y-2">
          {COMMUNION_PRAYER_ORDER.map((id, idx) => {
            const prayer = COMMUNION_PRAYERS[id];
            if (!prayer) return null;
            const itemKey = `prayer:${prayer.id}`;
            const inActiveCircle = activePrayerSet.has(id);
            const isAnchor = id === COMMUNION_ANCHOR_PRAYER_ID;

            return (
              <Card
                key={id}
                tone={inActiveCircle ? 'ochre' : 'default'}
                padding="sm"
                interactive
                onClick={() =>
                  setReadingTarget({ kind: 'prayer', itemKey, prayer })
                }
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium text-[var(--text-muted)]">
                        #{idx + 1}
                      </span>
                      {isAnchor && (
                        <Badge tone="slate">Завершающий якорь</Badge>
                      )}
                      {inActiveCircle && !isAnchor && (
                        <Badge tone="ochre">В текущем наборе</Badge>
                      )}
                    </div>
                    <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                      {prayer.title[language]}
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
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <SegmentedControl
        ariaLabel="Разделы ко Причастию"
        options={COMMUNION_TABS}
        value={activeTab}
        onChange={setActiveTab}
      />

      {activeTab === 'prep' && (
        <div className="space-y-4">
          <Card tone="ochre" padding="md">
            <p className="text-xs leading-relaxed text-[var(--text-primary)]">
              {activeRule.pastoralNote.text}
            </p>
          </Card>

          <div className="space-y-2">
            <SegmentedControl
              ariaLabel="Уровень подготовки ко Причастию"
              size="sm"
              options={PREP_LEVEL_OPTIONS}
              value={communionPrepLevel}
              onChange={(level) =>
                dispatch({
                  type: 'UPDATE_PREFERENCES',
                  patch: { communionPrepLevel: level },
                })
              }
            />
            <div className="flex items-center justify-between gap-2 px-1 text-xs text-[var(--text-secondary)]">
              <span>{activeRule.subtitle}</span>
              <span className="shrink-0 font-medium text-[var(--text-primary)]">
                {activeRule.estimatedMinutes.min}–{activeRule.estimatedMinutes.max} мин
              </span>
            </div>
          </div>

          <Card tone="subtle" padding="sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Подвижный круг молитв: Набор {activeCircle.index + 1} из{' '}
                  {COMMUNION_PRAYER_CIRCLES.length}
                </p>
                <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {activeCircle.title} — {activeCircle.theme}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                className="shrink-0"
                onClick={() =>
                  dispatch({
                    type: 'NEXT_COMMUNION_CIRCLE',
                    totalCircles: COMMUNION_PRAYER_CIRCLES.length,
                  })
                }
              >
                <RotateCcwIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
                Следующий набор
              </Button>
            </div>
          </Card>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Отмечено: {completedCount} из {ruleItemKeys.length}
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={() => dispatch({ type: 'RESET_COMMUNION_CHECKED_ITEMS' })}
                className="text-xs font-medium text-[var(--accent-ochre)] hover:underline cursor-pointer"
              >
                Сбросить отметки
              </button>
            )}
          </div>

          {activeCanon && (
            <section className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Канон ко Святому Причащению
                </p>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Чередуются {COMMUNION_CANON_ORDER.length} канона
                </span>
              </div>

              {(() => {
                const itemKey = `canon:${activeCanon.id}`;
                const checked = checkedSet.has(itemKey);

                return (
                  <Card key={itemKey} tone="default" padding="sm">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({
                              type: 'TOGGLE_COMMUNION_CHECKED_ITEM',
                              itemId: itemKey,
                            })
                          }
                          aria-label="Отметить прочитанным"
                          className={[
                            'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                            checked
                              ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                              : 'border-[var(--border-strong)] bg-transparent',
                          ].join(' ')}
                        >
                          {checked && <CheckIcon className="h-3.5 w-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setReadingTarget({
                              kind: 'canon',
                              itemKey,
                              canon: activeCanon,
                            })
                          }
                          className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left cursor-pointer"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <p
                              className={[
                                'font-serif text-sm font-semibold',
                                checked
                                  ? 'text-[var(--text-muted)] line-through'
                                  : 'text-[var(--text-primary)]',
                              ].join(' ')}
                            >
                              {activeCanon.title[language]}
                            </p>
                            <p className="text-[11px] text-[var(--text-secondary)]">
                              {activeCanon.toneLabel[language]} ·{' '}
                              {activeCanon.odes.length} песен · ~
                              {activeCanon.estimatedMinutes} мин
                            </p>
                          </div>
                          <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                        </button>
                      </div>

                      <div className="flex justify-end border-t border-[var(--border-soft)] pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({ type: 'TOGGLE_COMMUNION_CANON' })
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                        >
                          <RotateCcwIcon className="h-3 w-3 text-[var(--accent-ochre)]" />
                          <span>
                            Сменить канон ({activeCanonNumber} /{' '}
                            {COMMUNION_CANON_ORDER.length})
                          </span>
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })()}
            </section>
          )}

          <section className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Псалтирь
            </p>
            {activeRule.psalmRefs.map((ref) => {
              const psalm = PSALMS_BY_ID[ref.psalmId];
              if (!psalm) return null;
              const itemKey = `psalm:${psalm.id}`;
              const checked = checkedSet.has(itemKey);

              return (
                <Card key={itemKey} tone="default" padding="sm">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'TOGGLE_COMMUNION_CHECKED_ITEM',
                          itemId: itemKey,
                        })
                      }
                      aria-label="Отметить прочитанным"
                      className={[
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                        checked
                          ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                          : 'border-[var(--border-strong)] bg-transparent',
                      ].join(' ')}
                    >
                      {checked && <CheckIcon className="h-3.5 w-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setReadingTarget({ kind: 'psalm', itemKey, psalm })
                      }
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p
                          className={[
                            'font-serif text-sm font-semibold',
                            checked
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)]',
                          ].join(' ')}
                        >
                          {psalm.title[language]}
                        </p>
                        {ref.note && (
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {ref.note}
                          </p>
                        )}
                      </div>
                      <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </section>

          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Последование ко Причастию
              </p>
              <button
                type="button"
                onClick={() => setShowAllPrayersCatalog(true)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-ochre)] hover:underline cursor-pointer"
              >
                <BookOpenIcon className="h-3.5 w-3.5" />
                Все молитвы ко Причастию ({COMMUNION_PRAYER_ORDER.length})
              </button>
            </div>

            {activePrayerIds.map((id) => {
              const prayer = COMMUNION_PRAYERS[id];
              if (!prayer) return null;
              const itemKey = `prayer:${prayer.id}`;
              const checked = checkedSet.has(itemKey);
              const isAnchor = id === COMMUNION_ANCHOR_PRAYER_ID;

              return (
                <Card key={itemKey} tone="default" padding="sm">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'TOGGLE_COMMUNION_CHECKED_ITEM',
                          itemId: itemKey,
                        })
                      }
                      aria-label="Отметить прочитанным"
                      className={[
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                        checked
                          ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                          : 'border-[var(--border-strong)] bg-transparent',
                      ].join(' ')}
                    >
                      {checked && <CheckIcon className="h-3.5 w-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setReadingTarget({ kind: 'prayer', itemKey, prayer })
                      }
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p
                          className={[
                            'font-serif text-sm font-semibold',
                            checked
                              ? 'text-[var(--text-muted)] line-through'
                              : 'text-[var(--text-primary)]',
                          ].join(' ')}
                        >
                          {prayer.title[language]}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {prayer.author ?? ''}
                          {isAnchor ? ' · завершающий якорь' : ''}
                        </p>
                      </div>
                      <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </section>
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
              {COMMUNION_THANKSGIVING.title[language]}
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
                      {prayer.title[language]}
                    </h3>
                    {prayer.author && (
                      <p className="text-xs text-[var(--text-muted)]">
                        {prayer.author}
                      </p>
                    )}
                  </div>

                  <BreathTextRenderer
                    stanzas={prayer.stanzas}
                    language={language}
                    showBreathFormatting={showBreathFormatting}
                    showPastoralRemarks={showPastoralRemarks}
                    highlightCslGlossaryWords={highlightCslGlossaryWords}
                    glossary={GLOSSARY}
                    onSelectGlossaryEntry={setGlossaryEntry}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <GlossaryEntrySheet
        entry={glossaryEntry}
        onClose={() => setGlossaryEntry(null)}
      />
    </div>
  );
}
