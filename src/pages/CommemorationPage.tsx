import { useState } from 'react';
import type {
  CommemorationCard,
  CommemorationCategory,
  CommemorationGroup,
  CommemorationMode,
} from '../types';
import {
  COMMEMORATION_CATEGORY_LABELS,
  getCommemorationGroup,
  LIVING_COMMEMORATION_CATEGORIES,
  partitionCommemorations,
  useAppStore,
} from '../store';
import {
  ArchiveIcon,
  Badge,
  BottomSheet,
  Button,
  Card,
  CheckIcon,
  EditIcon,
  PinIcon,
  PlusIcon,
  RubricLabel,
  SegmentedControl,
  SparklesIcon,
  TrashIcon,
} from '../components/ui';
import {
  SectionGuideCard,
  SectionGuideTrigger,
} from '../components/guide/SectionGuideCard';

type MainSectionTab = 'living' | 'departed' | 'archived';
type LivingSubFilter = 'all' | Exclude<CommemorationCategory, 'departed'>;

const ALL_CATEGORIES: CommemorationCategory[] = [
  'loved_ones',
  'sick',
  'departed',
  'offenders',
  'church',
];

const CARDS_PER_SESSION_OPTIONS = [3, 4, 5];

const MODE_OPTIONS: { value: CommemorationMode; label: string }[] = [
  { value: 'focused', label: 'Глубоко о нескольких' },
  { value: 'all', label: 'Помянуть всех' },
];

export function CommemorationPage() {
  const { state, dispatch } = useAppStore();
  const { commemorations, commemorationSettings } = state;

  const [activeTab, setActiveTab] = useState<MainSectionTab>('living');
  const [livingFilter, setLivingFilter] = useState<LivingSubFilter>('all');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CommemorationCard | null>(null);
  const [groupInput, setGroupInput] = useState<CommemorationGroup>('living');
  const [livingCategoryInput, setLivingCategoryInput] =
    useState<Exclude<CommemorationCategory, 'departed'>>('loved_ones');
  const [nameInput, setNameInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [pinnedInput, setPinnedInput] = useState(false);

  const [gratitudeCard, setGratitudeCard] = useState<CommemorationCard | null>(
    null,
  );
  const [gratitudeNote, setGratitudeNote] = useState('');

  const activeCards = commemorations.filter((c) => !c.isArchived);
  const archivedCards = commemorations.filter((c) => c.isArchived);
  const { living: livingCards, departed: departedCards } =
    partitionCommemorations(activeCards);

  const openAddForm = (presetGroup?: CommemorationGroup) => {
    const initialGroup: CommemorationGroup =
      presetGroup ?? (activeTab === 'departed' ? 'departed' : 'living');
    setEditingCard(null);
    setGroupInput(initialGroup);
    setLivingCategoryInput(
      initialGroup === 'living' && livingFilter !== 'all'
        ? livingFilter
        : 'loved_ones',
    );
    setNameInput('');
    setNoteInput('');
    setPinnedInput(false);
    setIsFormOpen(true);
  };

  const openEditForm = (card: CommemorationCard) => {
    const group = getCommemorationGroup(card);
    setEditingCard(card);
    setGroupInput(group);
    setLivingCategoryInput(
      card.category === 'departed' ? 'loved_ones' : card.category,
    );
    setNameInput(card.name);
    setNoteInput(card.note ?? '');
    setPinnedInput(Boolean(card.pinned));
    setIsFormOpen(true);
  };

  const handleSubmitForm = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = nameInput.trim();
    if (!trimmedName) return;

    const resolvedCategory: CommemorationCategory =
      groupInput === 'departed' ? 'departed' : livingCategoryInput;

    if (editingCard) {
      dispatch({
        type: 'UPDATE_COMMEMORATION',
        id: editingCard.id,
        patch: {
          name: trimmedName,
          category: resolvedCategory,
          note: noteInput.trim() || undefined,
          pinned: pinnedInput,
        },
      });
    } else {
      dispatch({
        type: 'ADD_COMMEMORATION',
        card: {
          id: `comm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: trimmedName,
          category: resolvedCategory,
          note: noteInput.trim() || undefined,
          pinned: pinnedInput,
        },
      });
      setActiveTab(groupInput === 'departed' ? 'departed' : 'living');
    }

    setIsFormOpen(false);
  };

  const toggleEnabledCategory = (category: CommemorationCategory) => {
    const current = commemorationSettings.enabledCategories;
    const exists = current.includes(category);
    const next = exists
      ? current.filter((c) => c !== category)
      : [...current, category];
    dispatch({
      type: 'UPDATE_COMMEMORATION_SETTINGS',
      patch: { enabledCategories: next },
    });
  };

  const visibleCards =
    activeTab === 'archived'
      ? archivedCards
      : activeTab === 'departed'
        ? departedCards
        : livingFilter === 'all'
          ? livingCards
          : livingCards.filter((card) => card.category === livingFilter);

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
              Помянник
            </h1>
            <SectionGuideTrigger
              id="commemoration"
              label="Как устроен Помянник"
            />
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            Имена живых и усопших хранятся бережно на устройстве. В молитве можно
            поминать всех сразу или глубоко по 3–5 человек за раз.
          </p>
        </div>

        <Button variant="ochre" size="sm" onClick={() => openAddForm()}>
          <PlusIcon className="h-4 w-4" />
          Добавить
        </Button>
      </div>

      <SectionGuideCard
        id="commemoration"
        title="Живые, усопшие и два способа поминания"
        body="В режиме «Глубоко о нескольких» приложение показывает 3–5 имён из списков «О здравии» и «О упокоении», мягко сменяя их каждый день, чтобы можно было не торопясь помолиться о каждом в отдельности. А если в какой-то день хочется прочесть весь список целиком — достаточно в один тап переключиться на «Помянуть всех» прямо во время молитвы."
      />

      {/* Настройки режима поминания в молитве */}
      <Card tone="default" variant="stone" padding="md">
        <div className="space-y-3.5">
          <div className="space-y-2">
            <RubricLabel>Режим поминания в молитве</RubricLabel>
            <SegmentedControl
              ariaLabel="Режим поминания в молитве"
              size="sm"
              options={MODE_OPTIONS}
              value={commemorationSettings.commemorationMode}
              onChange={(commemorationMode) =>
                dispatch({
                  type: 'UPDATE_COMMEMORATION_SETTINGS',
                  patch: { commemorationMode },
                })
              }
            />
            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              {commemorationSettings.commemorationMode === 'focused'
                ? 'В каждой молитве — по 3–5 имён с заметками (баланс живых и усопших), каждый день имена спокойно сменяются.'
                : 'В молитве открывается весь активный список — компактно в двух блоках «О здравии» и «О упокоении».'}
            </p>
          </div>

          {commemorationSettings.commemorationMode === 'focused' && (
            <div className="flex items-center justify-between gap-3 border-t border-[var(--border-soft)] pt-3">
              <span className="text-xs font-medium text-[var(--text-primary)]">
                Имён за одну молитву
              </span>
              <div className="flex items-center gap-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-1">
                {CARDS_PER_SESSION_OPTIONS.map((count) => {
                  const active = commemorationSettings.cardsPerSession === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'UPDATE_COMMEMORATION_SETTINGS',
                          patch: { cardsPerSession: count },
                        })
                      }
                      className={[
                        'h-7 w-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
                        active
                          ? 'bg-[var(--accent-ochre)] text-white'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                      ].join(' ')}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-1.5 border-t border-[var(--border-soft)] pt-3">
            <p className="text-[11px] text-[var(--text-muted)]">
              Какие группы включать в молитву:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ALL_CATEGORIES.map((category) => {
                const enabled =
                  commemorationSettings.enabledCategories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => toggleEnabledCategory(category)}
                    aria-pressed={enabled}
                    className={[
                      'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                      enabled
                        ? 'border-[var(--accent-ochre)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                        : 'border-[var(--border-soft)] bg-transparent text-[var(--text-muted)]',
                    ].join(' ')}
                  >
                    {enabled && (
                      <CheckIcon className="h-3 w-3 text-[var(--accent-ochre)]" />
                    )}
                    {COMMEMORATION_CATEGORY_LABELS[category]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

      {/* Главные разделы: О здравии / О упокоении / Архив */}
      <div
        role="tablist"
        aria-label="Разделы Помянника"
        className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--bg-subtle)] p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'living'}
          onClick={() => setActiveTab('living')}
          className={[
            'flex flex-col items-center justify-center rounded-xl px-2 py-2 text-center transition-all cursor-pointer',
            activeTab === 'living'
              ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
          ].join(' ')}
        >
          <span className="text-xs font-semibold">О здравии</span>
          <span className="mt-0.5 text-[10px] text-[var(--text-muted)]">
            Живые · {livingCards.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'departed'}
          onClick={() => setActiveTab('departed')}
          className={[
            'flex flex-col items-center justify-center rounded-xl px-2 py-2 text-center transition-all cursor-pointer',
            activeTab === 'departed'
              ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
          ].join(' ')}
        >
          <span className="text-xs font-semibold">О упокоении</span>
          <span className="mt-0.5 text-[10px] text-[var(--text-muted)]">
            Усопшие · {departedCards.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'archived'}
          onClick={() => setActiveTab('archived')}
          className={[
            'flex flex-col items-center justify-center rounded-xl px-2 py-2 text-center transition-all cursor-pointer',
            activeTab === 'archived'
              ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
          ].join(' ')}
        >
          <span className="text-xs font-semibold">Архив</span>
          <span className="mt-0.5 text-[10px] text-[var(--text-muted)]">
            Память · {archivedCards.length}
          </span>
        </button>
      </div>

      {/* Рубрика текущего раздела и подфильтры для живых */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <RubricLabel>
            {activeTab === 'living'
              ? `О здравии (${livingCards.length})`
              : activeTab === 'departed'
                ? `О упокоении (${departedCards.length})`
                : `Архив (${archivedCards.length})`}
          </RubricLabel>
          {activeTab !== 'archived' && (
            <button
              type="button"
              onClick={() =>
                openAddForm(activeTab === 'departed' ? 'departed' : 'living')
              }
              className="text-xs font-medium text-[var(--accent-rubric)] hover:underline cursor-pointer"
            >
              + Добавить имя
            </button>
          )}
        </div>

        {activeTab === 'living' && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setLivingFilter('all')}
              className={[
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer',
                livingFilter === 'all'
                  ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                  : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
              ].join(' ')}
            >
              Все ({livingCards.length})
            </button>
            {LIVING_COMMEMORATION_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() =>
                  setLivingFilter(
                    category as Exclude<CommemorationCategory, 'departed'>,
                  )
                }
                className={[
                  'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer',
                  livingFilter === category
                    ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                    : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
                ].join(' ')}
              >
                {COMMEMORATION_CATEGORY_LABELS[category]}
              </button>
            ))}
          </div>
        )}
      </div>

      {visibleCards.length === 0 ? (
        <Card tone="default" padding="lg">
          <div className="space-y-3 text-center">
            <p className="font-serif text-base font-semibold text-[var(--text-primary)]">
              {activeTab === 'archived'
                ? 'В архиве пока пусто'
                : activeTab === 'departed'
                  ? 'Список «О упокоении» пока пуст'
                  : 'В этом списке пока нет имён'}
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeTab === 'archived'
                ? 'Сюда можно убирать карточки, когда нужда потеряла актуальность, но хочется сохранить память.'
                : activeTab === 'departed'
                  ? 'Добавь имена усопших родных и близких — они будут бережно поминаться в отдельном блоке «О упокоении».'
                  : 'Добавь имена близких, болящих, духовника или тех, с кем непросто — приложение будет бережно включать их в молитву.'}
            </p>
            {activeTab !== 'archived' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  openAddForm(activeTab === 'departed' ? 'departed' : 'living')
                }
              >
                <PlusIcon className="h-4 w-4" />
                {activeTab === 'departed'
                  ? 'Добавить имя о упокоении'
                  : 'Добавить имя о здравии'}
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {visibleCards.map((card) => {
            const isDeparted = card.category === 'departed';
            return (
              <Card key={card.id} tone="default" padding="md">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="font-serif text-base font-semibold text-[var(--text-primary)]">
                          {card.name}
                        </h2>
                        {card.pinned && <Badge tone="ochre">Закреплено</Badge>}
                        {card.answeredAt && (
                          <Badge tone="slate">Благодарность отмечена</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {isDeparted
                          ? 'О упокоении'
                          : `О здравии · ${COMMEMORATION_CATEGORY_LABELS[card.category]}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      {!card.isArchived && (
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({
                              type: 'UPDATE_COMMEMORATION',
                              id: card.id,
                              patch: { pinned: !card.pinned },
                            })
                          }
                          title={
                            card.pinned ? 'Открепить' : 'Закрепить в каждом правиле'
                          }
                          aria-label={card.pinned ? 'Открепить' : 'Закрепить'}
                          className={[
                            'flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer',
                            card.pinned
                              ? 'bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
                              : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]',
                          ].join(' ')}
                        >
                          <PinIcon className="h-3.5 w-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openEditForm(card)}
                        aria-label="Редактировать"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <EditIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {card.note && (
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {card.note}
                    </p>
                  )}

                  {card.gratitudeNote && (
                    <p className="rounded-xl bg-[var(--accent-ochre-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)]">
                      Благодарность: {card.gratitudeNote}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {!card.isArchived && !isDeparted && !card.answeredAt && (
                        <button
                          type="button"
                          onClick={() => {
                            setGratitudeCard(card);
                            setGratitudeNote('');
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-ochre)] hover:underline cursor-pointer"
                        >
                          <SparklesIcon className="h-3.5 w-3.5" />
                          Поблагодарить / ответ
                        </button>
                      )}
                      {card.answeredAt && (
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({
                              type: 'CLEAR_COMMEMORATION_ANSWERED',
                              id: card.id,
                            })
                          }
                          className="text-xs text-[var(--text-muted)] hover:underline cursor-pointer"
                        >
                          Снять отметку ответа
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: 'UPDATE_COMMEMORATION',
                            id: card.id,
                            patch: { isArchived: !card.isArchived },
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <ArchiveIcon className="h-3.5 w-3.5" />
                        {card.isArchived ? 'Вернуть' : 'В архив'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({ type: 'REMOVE_COMMEMORATION', id: card.id })
                        }
                        aria-label="Удалить карточку"
                        className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--accent-crisis)] cursor-pointer"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Форма добавления / редактирования с первичным выбором «О здравии» / «О упокоении» */}
      <BottomSheet
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingCard ? 'Редактировать запись' : 'Новое имя в помянник'}
        subtitle="Данные хранятся только локально на устройстве"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Раздел поминания
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGroupInput('living')}
                aria-pressed={groupInput === 'living'}
                className={[
                  'rounded-2xl border px-3 py-2.5 text-left transition-colors cursor-pointer',
                  groupInput === 'living'
                    ? 'border-[var(--accent-rubric)] bg-[var(--accent-rubric-soft)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-card)]',
                ].join(' ')}
              >
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  О здравии
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  Живые
                </p>
              </button>

              <button
                type="button"
                onClick={() => setGroupInput('departed')}
                aria-pressed={groupInput === 'departed'}
                className={[
                  'rounded-2xl border px-3 py-2.5 text-left transition-colors cursor-pointer',
                  groupInput === 'departed'
                    ? 'border-[var(--accent-slate)] bg-[var(--accent-slate-soft)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-card)]',
                ].join(' ')}
              >
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  О упокоении
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  Усопшие
                </p>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="comm-name-input"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Имя (или о ком прошение)
            </label>
            <input
              id="comm-name-input"
              type="text"
              required
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={
                groupInput === 'departed'
                  ? 'Например: р. Б. Николай, бабушка Мария'
                  : 'Например: Анна, о. Сергий, мама Елена'
              }
              className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-ochre)]"
            />
          </div>

          {groupInput === 'living' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Подгруппа (необязательно)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {LIVING_COMMEMORATION_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      setLivingCategoryInput(
                        category as Exclude<CommemorationCategory, 'departed'>,
                      )
                    }
                    className={[
                      'rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer',
                      livingCategoryInput === category
                        ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                        : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
                    ].join(' ')}
                  >
                    {COMMEMORATION_CATEGORY_LABELS[category]}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="comm-note-input"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              {groupInput === 'departed'
                ? 'Памятная заметка (необязательно)'
                : 'Краткая нужда (необязательно)'}
            </label>
            <textarea
              id="comm-note-input"
              rows={2}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={
                groupInput === 'departed'
                  ? 'Например: дедушка, день памяти 14 мая...'
                  : 'Например: перед операцией, поиск работы, примирение...'
              }
              className="w-full resize-none rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-ochre)]"
            />
          </div>

          <label className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3.5 py-3 text-xs font-medium text-[var(--text-primary)] cursor-pointer">
            <span>Закрепить в каждом правиле</span>
            <input
              type="checkbox"
              checked={pinnedInput}
              onChange={(e) => setPinnedInput(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-ochre)]"
            />
          </label>

          <Button type="submit" variant="ochre" fullWidth size="lg">
            {editingCard ? 'Сохранить изменения' : 'Добавить в помянник'}
          </Button>
        </form>
      </BottomSheet>

      <BottomSheet
        open={gratitudeCard !== null}
        onClose={() => setGratitudeCard(null)}
        title="Поблагодарить Бога"
        subtitle={gratitudeCard ? `Помянник: ${gratitudeCard.name}` : undefined}
      >
        {gratitudeCard && (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Если ситуация разрешилась, человеку стало лучше или пришёл тихий
              ответ — можно записать короткую благодарность.
            </p>
            <textarea
              rows={3}
              value={gratitudeNote}
              onChange={(e) => setGratitudeNote(e.target.value)}
              placeholder="Слава Богу за... (необязательно)"
              className="w-full resize-none rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-ochre)]"
            />
            <Button
              variant="ochre"
              fullWidth
              onClick={() => {
                dispatch({
                  type: 'MARK_COMMEMORATION_ANSWERED',
                  id: gratitudeCard.id,
                  gratitudeNote,
                });
                setGratitudeCard(null);
              }}
            >
              Отметить с благодарностью
            </Button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
