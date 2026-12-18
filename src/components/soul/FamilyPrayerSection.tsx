import { useEffect, useState } from 'react';
import {
  COMMUNION_CHILD_INTRO,
  COMMUNION_CHILD_PRAYER,
  COMMUNION_CHILD_QUESTIONS,
  COMMUNION_CHILD_STORIES,
  COMMUNION_CHILD_THANKSGIVING,
  EVENING_CANDLE_ANCHOR,
  EVENING_CHANTS,
  EVENING_FIRELIGHTS,
  EVENING_PEBBLES,
  EVENING_SINGING_PARENT_NOTE,
  EVENING_SLEEP_PRAYER,
  getDailyGiftVerseIndex,
  MORNING_ANCHOR,
  MORNING_CHILD_PRAYER,
  MORNING_DOORSTEP_BLESSING,
  MORNING_GIFT_VERSES,
  PARENT_GUIDE_POINTS,
  PARENT_GUIDE_TITLE,
  type FamilyPrayerScenarioId,
} from '../../data/familyPrayer';
import { partitionCommemorations, useAppStore } from '../../store';
import {
  Badge,
  BookOpenIcon,
  Card,
  ChaliceIcon,
  ChevronDownIcon,
  FlameIcon,
  HeartIcon,
  MoonIcon,
  RotateCcwIcon,
  RubricLabel,
  SegmentedControl,
  SparklesIcon,
  StoneDivider,
  SunriseIcon,
  UsersIcon,
} from '../ui';

interface FamilyPrayerSectionProps {
  initialScenario?: FamilyPrayerScenarioId;
}

const SCENARIO_OPTIONS: { value: FamilyPrayerScenarioId; label: string }[] = [
  { value: 'morning', label: 'Утро' },
  { value: 'evening', label: 'Вечер' },
  { value: 'communion', label: 'Причастие' },
];

export function FamilyPrayerSection({
  initialScenario = 'morning',
}: FamilyPrayerSectionProps) {
  const { state } = useAppStore();
  const [scenario, setScenario] =
    useState<FamilyPrayerScenarioId>(initialScenario);
  const [isParentGuideOpen, setIsParentGuideOpen] = useState(false);
  const [giftIndex, setGiftIndex] = useState<number>(() =>
    getDailyGiftVerseIndex(),
  );
  const [storyIndex, setStoryIndex] = useState<number>(0);
  const [activeChantId, setActiveChantId] = useState<string>(
    EVENING_CHANTS[0].id,
  );

  useEffect(() => {
    setScenario(initialScenario);
  }, [initialScenario]);

  const activeGift =
    MORNING_GIFT_VERSES[giftIndex % MORNING_GIFT_VERSES.length];
  const activeStory =
    COMMUNION_CHILD_STORIES[storyIndex % COMMUNION_CHILD_STORIES.length];
  const activeChant =
    EVENING_CHANTS.find((c) => c.id === activeChantId) ?? EVENING_CHANTS[0];

  const { living: livingCommemorations } = partitionCommemorations(
    state.commemorations.filter((c) => !c.isArchived),
  );

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <RubricLabel>Семейная молитва · 3–10 лет</RubricLabel>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Короткие, тёплые сценарии для чтения вслух вместе с детьми — через
          живое действие, историю и разговор своими словами.
        </p>
      </div>

      {/* Сворачиваемая памятка для родителей */}
      <Card tone="default" variant="stone" padding="none" className="overflow-hidden">
        <button
          type="button"
          onClick={() => setIsParentGuideOpen((prev) => !prev)}
          aria-expanded={isParentGuideOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
        >
          <div className="min-w-0">
            <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
              {PARENT_GUIDE_TITLE}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Короткая памятка родителям (2–5 минут живого внимания)
            </p>
          </div>
          <ChevronDownIcon
            className={[
              'h-4 w-4 shrink-0 text-[var(--accent-ochre)] transition-transform duration-150',
              isParentGuideOpen ? 'rotate-180' : '',
            ].join(' ')}
          />
        </button>

        {isParentGuideOpen && (
          <ul className="space-y-2.5 border-t border-[var(--border-soft)] px-4 py-3.5">
            {PARENT_GUIDE_POINTS.map((point, idx) => (
              <li
                key={idx}
                className="border-l-2 border-[var(--accent-ochre)]/50 pl-3 text-xs leading-relaxed text-[var(--text-secondary)]"
              >
                {point}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <SegmentedControl
        ariaLabel="Сценарий семейной молитвы с детьми"
        size="sm"
        options={SCENARIO_OPTIONS}
        value={scenario}
        onChange={setScenario}
      />

      {/* ================================================================= */}
      {/* 1. УТРО С ДЕТЬМИ (1–2 мин)                                        */}
      {/* ================================================================= */}
      {scenario === 'morning' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SunriseIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
              <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                Утро с детьми
              </h2>
            </div>
            <Badge tone="ochre">1–2 мин · когда все спешат</Badge>
          </div>

          {/* Шаг 1: Открыть окно свету */}
          <Card tone="ochre" variant="stone" padding="md">
            <div className="space-y-2.5">
              <RubricLabel>Шаг 1 · Живой якорь — {MORNING_ANCHOR.title}</RubricLabel>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {MORNING_ANCHOR.instruction}
              </p>
              <p className="rounded-xl border border-[var(--accent-ochre)]/40 bg-[var(--bg-card)]/90 px-3.5 py-3 font-serif text-base font-semibold leading-relaxed text-[var(--text-primary)]">
                «{MORNING_ANCHOR.phrase}»
              </p>
            </div>
          </Card>

          {/* Шаг 2: Короткая утренняя молитва */}
          <Card tone="default" padding="md">
            <div className="space-y-3">
              <RubricLabel>Шаг 2 · Короткая утренняя молитва</RubricLabel>
              <div className="space-y-2 font-serif text-[1.0625rem] leading-[1.78] text-[var(--text-primary)]">
                {MORNING_CHILD_PRAYER.map((line, idx) => (
                  <p key={idx} className="m-0">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </Card>

          {/* Шаг 3: Слово-подарок на день */}
          <Card tone="default" variant="stone" padding="md">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <RubricLabel>Шаг 3 · Слово-подарок на день</RubricLabel>
                <Badge tone="slate">{activeGift.reference}</Badge>
              </div>

              <blockquote className="font-serif text-lg font-semibold leading-snug text-[var(--text-primary)]">
                «{activeGift.verse}»
              </blockquote>

              <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/75 px-3.5 py-2.5 space-y-1">
                <p className="text-xs font-semibold text-[var(--accent-rubric)]">
                  Секретная миссия в садик или школу:
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                  {activeGift.mission}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs text-[var(--text-muted)]">
                  Слово {(giftIndex % MORNING_GIFT_VERSES.length) + 1} из{' '}
                  {MORNING_GIFT_VERSES.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setGiftIndex((prev) => (prev + 1) % MORNING_GIFT_VERSES.length)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ochre)] cursor-pointer"
                >
                  <RotateCcwIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
                  Другое слово
                </button>
              </div>
            </div>
          </Card>

          {/* Шаг 4: Благословение на пороге */}
          <Card tone="subtle" padding="md">
            <div className="flex items-start gap-3">
              <HeartIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-rubric)]" />
              <div className="space-y-1">
                <p className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                  Шаг 4 · {MORNING_DOORSTEP_BLESSING.title}
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {MORNING_DOORSTEP_BLESSING.parentNote}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ================================================================= */}
      {/* 2. ВЕЧЕР С ДЕТЬМИ (3–5 мин)                                       */}
      {/* ================================================================= */}
      {scenario === 'evening' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MoonIcon className="h-4 w-4 text-[var(--accent-slate)]" />
              <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                Вечер с детьми
              </h2>
            </div>
            <Badge tone="slate">3–5 мин · тепло перед сном</Badge>
          </div>

          {/* Шаг 1: Свеча */}
          <Card tone="ochre" variant="stone" padding="md">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-card)] text-[var(--accent-rubric)]">
                <FlameIcon className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <RubricLabel>Шаг 1 · Живой якорь — {EVENING_CANDLE_ANCHOR.title}</RubricLabel>
                <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                  {EVENING_CANDLE_ANCHOR.instruction}
                </p>
              </div>
            </div>
          </Card>

          {/* Шаг 2: Три огонька дня */}
          <Card tone="default" padding="md">
            <div className="space-y-3.5">
              <div className="space-y-1">
                <RubricLabel>Шаг 2 · Три огонька дня</RubricLabel>
                <p className="text-xs text-[var(--text-secondary)]">
                  Поговорите по очереди своими словами — и взрослые, и дети:
                </p>
              </div>

              <ol className="space-y-3">
                {EVENING_FIRELIGHTS.map((item, idx) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]/75 p-3 space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-ochre-soft)] font-serif text-xs font-semibold text-[var(--accent-ochre)]">
                        {idx + 1}
                      </span>
                      <span className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </span>
                    </div>
                    <p className="font-serif text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                      {item.question}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      {item.hint}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </Card>

          {/* Шаг 3: Камушки за близких + интеграция с Помянником */}
          <Card tone="default" variant="stone" padding="md">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <UsersIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
                <RubricLabel>Шаг 3 · {EVENING_PEBBLES.title}</RubricLabel>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {EVENING_PEBBLES.instruction}
              </p>

              {livingCommemorations.length > 0 && (
                <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/75 p-3 space-y-2">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Из вашего Помянника «О здравии»:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {livingCommemorations.map((card) => (
                      <span
                        key={card.id}
                        className="rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-2.5 py-1 font-serif text-xs font-medium text-[var(--text-primary)]"
                      >
                        {card.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Шаг 4: Короткое пение вместе */}
          <Card tone="default" padding="md">
            <div className="space-y-3">
              <RubricLabel>Шаг 4 · Короткое пение вместе</RubricLabel>

              <div className="flex flex-wrap gap-1.5">
                {EVENING_CHANTS.map((chant) => {
                  const active = chant.id === activeChant.id;
                  return (
                    <button
                      key={chant.id}
                      type="button"
                      onClick={() => setActiveChantId(chant.id)}
                      className={[
                        'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                        active
                          ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                          : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
                      ].join(' ')}
                    >
                      {chant.title}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)]/80 px-4 py-3 space-y-1 font-serif text-[1.0625rem] leading-[1.75] text-[var(--text-primary)]">
                {activeChant.lines.map((line, idx) => (
                  <p key={idx} className="m-0">
                    {line}
                  </p>
                ))}
              </div>

              <p className="border-l-2 border-[var(--accent-ochre)]/50 pl-3 text-xs italic leading-relaxed text-[var(--text-secondary)]">
                {EVENING_SINGING_PARENT_NOTE}
              </p>
            </div>
          </Card>

          {/* Шаг 5: Короткая молитва на сон + задуть свечу */}
          <Card tone="ochre" variant="stone" padding="md">
            <div className="space-y-3">
              <RubricLabel>Шаг 5 · Молитва на сон</RubricLabel>
              <div className="space-y-2 font-serif text-[1.0625rem] leading-[1.78] text-[var(--text-primary)]">
                {EVENING_SLEEP_PRAYER.map((line, idx) => (
                  <p key={idx} className="m-0">
                    {line}
                  </p>
                ))}
              </div>
              <p className="border-t border-[var(--border-soft)] pt-2.5 text-xs font-medium text-[var(--accent-rubric)]">
                Теперь пусть ребёнок сам задует свечу. Спокойной ночи!
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* ================================================================= */}
      {/* 3. КО ПРИЧАСТИЮ С ДЕТЬМИ (3–4 мин)                                */}
      {/* ================================================================= */}
      {scenario === 'communion' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ChaliceIcon className="h-4 w-4 text-[var(--accent-rubric)]" />
              <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                Ко Причастию с детьми
              </h2>
            </div>
            <Badge tone="ochre">3–4 мин · Встреча без страха</Badge>
          </div>

          <Card tone="ochre" variant="stone" padding="md">
            <div className="space-y-1.5">
              <RubricLabel>Как рассказать ребёнку</RubricLabel>
              <p className="font-serif text-base leading-relaxed text-[var(--text-primary)]">
                {COMMUNION_CHILD_INTRO}
              </p>
            </div>
          </Card>

          {/* Живая история из Евангелия */}
          <Card tone="default" variant="stone" padding="md">
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <BookOpenIcon className="h-4 w-4 text-[var(--accent-rubric)]" />
                  <RubricLabel>Живая история из Евангелия</RubricLabel>
                </div>
                <Badge tone="slate">{activeStory.reference}</Badge>
              </div>

              <div className="space-y-1">
                <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                  {activeStory.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {activeStory.summary}
                </p>
              </div>

              <div className="space-y-2.5 font-serif text-[1.03rem] leading-[1.78] text-[var(--text-primary)]">
                {activeStory.paragraphs.map((p, idx) => (
                  <p key={idx} className="m-0">
                    {p}
                  </p>
                ))}
              </div>

              <p className="rounded-xl border border-[var(--accent-ochre)]/40 bg-[var(--accent-ochre-soft)]/70 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[var(--text-primary)]">
                {activeStory.takeaway}
              </p>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-2.5">
                <span className="text-xs text-[var(--text-muted)]">
                  История {(storyIndex % COMMUNION_CHILD_STORIES.length) + 1} из{' '}
                  {COMMUNION_CHILD_STORIES.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setStoryIndex(
                      (prev) => (prev + 1) % COMMUNION_CHILD_STORIES.length,
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ochre)] cursor-pointer"
                >
                  <RotateCcwIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
                  Другая история
                </button>
              </div>
            </div>
          </Card>

          {/* Три честных детских вопроса перед Чашей */}
          <Card tone="default" padding="md">
            <div className="space-y-3">
              <RubricLabel>Три честных вопроса перед Чашей</RubricLabel>
              <ol className="space-y-2.5">
                {COMMUNION_CHILD_QUESTIONS.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-rubric-soft)] font-serif text-xs font-semibold text-[var(--accent-rubric)]">
                      {idx + 1}
                    </span>
                    <p className="font-serif text-[0.98rem] leading-relaxed text-[var(--text-primary)]">
                      {q}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </Card>

          {/* Короткая детская молитва ко Причастию */}
          <Card tone="ochre" variant="stone" padding="md">
            <div className="space-y-3">
              <RubricLabel>Детская молитва ко Причастию</RubricLabel>
              <div className="space-y-2 font-serif text-[1.0625rem] leading-[1.78] text-[var(--text-primary)]">
                {COMMUNION_CHILD_PRAYER.map((line, idx) => (
                  <p key={idx} className="m-0">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </Card>

          <StoneDivider variant="line" className="py-0.5" />

          {/* После Причастия (2 строчки благодарности) */}
          <Card tone="subtle" padding="md">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <SparklesIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
                <RubricLabel>После Причастия (2 строчки благодарности)</RubricLabel>
              </div>
              <div className="space-y-1.5 font-serif text-[1.03rem] leading-[1.75] text-[var(--text-primary)]">
                {COMMUNION_CHILD_THANKSGIVING.map((line, idx) => (
                  <p key={idx} className="m-0">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
