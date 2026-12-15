import { useState } from 'react';
import type { CommemorationCard, CommemorationCategory } from '../types';
import { COMMEMORATION_CATEGORY_LABELS, useAppStore } from '../store';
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
  SparklesIcon,
  TrashIcon,
} from '../components/ui';
import {
  SectionGuideCard,
  SectionGuideTrigger,
} from '../components/guide/SectionGuideCard';

type FilterTab = 'all' | 'archived' | CommemorationCategory;

const CATEGORIES: CommemorationCategory[] = [
  'loved_ones',
  'sick',
  'departed',
  'offenders',
  'church',
];

const CARDS_PER_SESSION_OPTIONS = [3, 4, 5];

export function CommemorationPage() {
  const { state, dispatch } = useAppStore();
  const { commemorations, commemorationSettings } = state;

  const [filter, setFilter] = useState<FilterTab>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CommemorationCard | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [categoryInput, setCategoryInput] =
    useState<CommemorationCategory>('loved_ones');
  const [noteInput, setNoteInput] = useState('');
  const [pinnedInput, setPinnedInput] = useState(false);

  const [gratitudeCard, setGratitudeCard] = useState<CommemorationCard | null>(
    null,
  );
  const [gratitudeNote, setGratitudeNote] = useState('');

  const openAddForm = () => {
    setEditingCard(null);
    setNameInput('');
    setCategoryInput(
      filter !== 'all' && filter !== 'archived' ? filter : 'loved_ones',
    );
    setNoteInput('');
    setPinnedInput(false);
    setIsFormOpen(true);
  };

  const openEditForm = (card: CommemorationCard) => {
    setEditingCard(card);
    setNameInput(card.name);
    setCategoryInput(card.category);
    setNoteInput(card.note ?? '');
    setPinnedInput(Boolean(card.pinned));
    setIsFormOpen(true);
  };

  const handleSubmitForm = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = nameInput.trim();
    if (!trimmedName) return;

    if (editingCard) {
      dispatch({
        type: 'UPDATE_COMMEMORATION',
        id: editingCard.id,
        patch: {
          name: trimmedName,
          category: categoryInput,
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
          category: categoryInput,
          note: noteInput.trim() || undefined,
          pinned: pinnedInput,
        },
      });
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

  const filteredCards = commemorations.filter((card) => {
    if (filter === 'archived') return Boolean(card.isArchived);
    if (card.isArchived) return false;
    if (filter === 'all') return true;
    return card.category === filter;
  });

  const activeCount = commemorations.filter((c) => !c.isArchived).length;
  const archivedCount = commemorations.filter((c) => c.isArchived).length;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
              Умный помянник
            </h1>
            <SectionGuideTrigger
              id="commemoration"
              label="Почему в молитве по 3–5 имён за раз"
            />
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            По 3–5 имён за одну молитву — список сменяется сам, чтобы за неделю
            помянуть каждого с теплом, а не скороговоркой.
          </p>
        </div>

        <Button variant="ochre" size="sm" onClick={openAddForm}>
          <PlusIcon className="h-4 w-4" />
          Добавить
        </Button>
      </div>

      <SectionGuideCard
        id="commemoration"
        title="Почему по 3–5 имён за раз"
        body="Когда список становится слишком длинным, мы невольно начинаем проговаривать его скороговоркой. Намного глубже назвать троих или четверых человек с настоящим теплом и паузой, подержав каждого перед Богом в тишине. Остальные имена не теряются — Молитвенник бережно чередует их от молитвы к молитве."
      />

      <Card tone="subtle" padding="md">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[var(--text-primary)]">
              Карточек в одной молитве
            </span>
            <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-card)] p-1 border border-[var(--border-soft)]">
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

          <div className="space-y-1.5">
            <p className="text-[11px] text-[var(--text-muted)]">
              Какие категории показывать в молитве:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((category) => {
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
                        ? 'border-[var(--accent-ochre)] bg-[var(--bg-card)] text-[var(--text-primary)]'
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

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={[
            'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer',
            filter === 'all'
              ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
              : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
          ].join(' ')}
        >
          Все ({activeCount})
        </button>
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setFilter(category)}
            className={[
              'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer',
              filter === category
                ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
            ].join(' ')}
          >
            {COMMEMORATION_CATEGORY_LABELS[category]}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setFilter('archived')}
          className={[
            'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer',
            filter === 'archived'
              ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
              : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
          ].join(' ')}
        >
          Архив ({archivedCount})
        </button>
      </div>

      {filteredCards.length === 0 ? (
        <Card tone="default" padding="lg">
          <div className="space-y-3 text-center">
            <p className="font-serif text-base font-semibold text-[var(--text-primary)]">
              {filter === 'archived'
                ? 'В архиве пока пусто'
                : 'В этом списке пока нет имён'}
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {filter === 'archived'
                ? 'Сюда можно убирать карточки, когда нужда потеряла актуальность, но хочется сохранить память.'
                : 'Добавь имена близких, болящих, усопших или тех, с кем непросто — приложение будет бережно показывать по несколько человек в каждой молитве.'}
            </p>
            {filter !== 'archived' && (
              <Button variant="secondary" size="sm" onClick={openAddForm}>
                <PlusIcon className="h-4 w-4" />
                Добавить первое имя
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filteredCards.map((card) => (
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
                      {COMMEMORATION_CATEGORY_LABELS[card.category]}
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
                        title={card.pinned ? 'Открепить' : 'Закрепить в каждом правиле'}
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
                    {!card.isArchived && !card.answeredAt && (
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
          ))}
        </div>
      )}

      <BottomSheet
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingCard ? 'Редактировать карточку' : 'Новое имя в помянник'}
        subtitle="Данные хранятся только локально на устройстве"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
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
              placeholder="Например: Анна, о. Сергий, мама Елена"
              className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-ochre)]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Категория
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setCategoryInput(category)}
                  className={[
                    'rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer',
                    categoryInput === category
                      ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
                  ].join(' ')}
                >
                  {COMMEMORATION_CATEGORY_LABELS[category]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="comm-note-input"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Краткая нужда (необязательно)
            </label>
            <textarea
              id="comm-note-input"
              rows={2}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Например: перед операцией, поиск работы, примирение..."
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
