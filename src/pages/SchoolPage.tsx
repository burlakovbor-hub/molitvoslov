import { useEffect, useState } from 'react';
import type {
  MentorTipAction,
  MentorTipCategory,
  SchoolArticle,
} from '../types';
import {
  MENTOR_TIPS,
  MENTOR_TIP_CATEGORY_LABELS,
} from '../data/mentorTips';
import { PRAYER_LADDER_STEPS } from '../data/prayerLadder';
import { SCHOOL_ARTICLES, SCHOOL_CATEGORY_LABELS } from '../data/school';
import { useAppStore } from '../store';
import { useBackButtonHandler } from '../services/nativeBridge';
import { formatRussianQuote } from '../utils/typography';
import {
  Badge,
  Button,
  Card,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CompassIcon,
  FeatherIcon,
  SegmentedControl,
} from '../components/ui';

export type SchoolTab = 'tips' | 'articles' | 'ladder';

interface SchoolPageProps {
  initialTab?: SchoolTab;
  onBack: () => void;
  onMentorAction?: (action: MentorTipAction) => void;
}

type TipFilter = 'all' | MentorTipCategory;

const SCHOOL_TABS: { value: SchoolTab; label: string }[] = [
  { value: 'tips', label: 'Если мешает' },
  { value: 'articles', label: 'Памятки' },
  { value: 'ladder', label: '10 ступеней' },
];

const TIP_CATEGORY_ORDER: MentorTipCategory[] = [
  'attention',
  'dryness',
  'thoughts',
  'relationships',
  'rhythm',
  'body_and_honesty',
];

export function SchoolPage({
  initialTab = 'tips',
  onBack,
  onMentorAction,
}: SchoolPageProps) {
  const { state, dispatch } = useAppStore();
  const [activeTab, setActiveTab] = useState<SchoolTab>(initialTab);
  const [tipFilter, setTipFilter] = useState<TipFilter>('all');
  const [selectedArticle, setSelectedArticle] = useState<SchoolArticle | null>(
    null,
  );

  useBackButtonHandler(Boolean(selectedArticle), () =>
    setSelectedArticle(null),
  );

  useEffect(() => {
    setActiveTab(initialTab);
    setSelectedArticle(null);
    window.scrollTo({ top: 0 });
  }, [initialTab]);

  if (selectedArticle) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-[var(--bg-canvas)] px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))] sm:border-x sm:border-[var(--border-soft)]">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedArticle(null)}
            className="-ml-2"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Ко всем памяткам
          </Button>
          <div className="flex items-center gap-2">
            <Badge tone="neutral">{selectedArticle.readingMinutes} мин чтения</Badge>
            <Button variant="ghost" size="sm" onClick={onBack}>
              В меню
            </Button>
          </div>
        </div>

        <article className="mt-4 flex-1 space-y-5 pb-10">
          <header className="space-y-2">
            <Badge tone="ochre">
              {SCHOOL_CATEGORY_LABELS[selectedArticle.category]}
            </Badge>
            <h1 className="font-serif text-2xl font-semibold leading-snug text-[var(--text-primary)]">
              {selectedArticle.title}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {selectedArticle.subtitle}
            </p>
          </header>

          <div className="space-y-5">
            {selectedArticle.sections.map((section, idx) => (
              <Card key={idx} tone="default" padding="lg">
                <div className="space-y-3">
                  {section.heading && (
                    <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                      {section.heading}
                    </h2>
                  )}

                  <div className="space-y-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {section.paragraphs.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </div>

                  {section.quote && (
                    section.quote.author ? (
                      <blockquote className="mt-2 rounded-2xl bg-[var(--accent-ochre-soft)] p-3.5">
                        <p className="font-serif text-sm italic leading-relaxed text-[var(--text-primary)]">
                          {formatRussianQuote(section.quote.text)}
                        </p>
                        <footer className="mt-1.5 text-xs font-medium text-[var(--text-secondary)]">
                          — {section.quote.author}
                        </footer>
                      </blockquote>
                    ) : (
                      <div className="mt-2 rounded-2xl bg-[var(--accent-ochre-soft)] p-3.5">
                        <p className="font-serif text-sm leading-relaxed text-[var(--text-primary)]">
                          {section.quote.text}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </Card>
            ))}
          </div>
        </article>
      </div>
    );
  }

  const filteredTips =
    tipFilter === 'all'
      ? MENTOR_TIPS
      : MENTOR_TIPS.filter((tip) => tip.category === tipFilter);

  const completedLadderSet = new Set(state.completedLadderStepIds);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-[var(--bg-canvas)] px-4 py-4 sm:border-x sm:border-[var(--border-soft)]">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
          <ChevronLeftIcon className="h-4 w-4" />
          Назад
        </Button>
        <Badge tone="ochre">Живое наставничество</Badge>
      </div>

      <div className="mt-4 flex-1 space-y-5 pb-10">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
            <FeatherIcon className="h-4 w-4" />
            <span>Школа молитвы</span>
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
            Опора и трезвые советы
          </h1>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Что делать, когда на молитве рассеянность, сухость или спешка, и как
            спокойно выстраивать свой ритм без самоосуждения.
          </p>
        </div>

        <SegmentedControl
          ariaLabel="Разделы Школы молитвы"
          size="sm"
          options={SCHOOL_TABS}
          value={activeTab}
          onChange={setActiveTab}
        />

        {activeTab === 'tips' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Выберите трудность, с которой столкнулись сейчас — здесь собраны
                {` ${MENTOR_TIPS.length}`} трезвых советов и практических шагов.
              </p>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setTipFilter('all')}
                  aria-pressed={tipFilter === 'all'}
                  className={[
                    'rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                    tipFilter === 'all'
                      ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
                  ].join(' ')}
                >
                  Все ({MENTOR_TIPS.length})
                </button>
                {TIP_CATEGORY_ORDER.map((category) => {
                  const active = tipFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setTipFilter(category)}
                      aria-pressed={active}
                      className={[
                        'rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                        active
                          ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
                          : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
                      ].join(' ')}
                    >
                      {MENTOR_TIP_CATEGORY_LABELS[category]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              {filteredTips.map((tip) => (
                <Card key={tip.id} tone="default" padding="md">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone="ochre">
                        {MENTOR_TIP_CATEGORY_LABELS[tip.category]}
                      </Badge>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {tip.situationTag}
                      </span>
                    </div>

                    <h2 className="font-serif text-lg font-semibold leading-snug text-[var(--text-primary)]">
                      {tip.title}
                    </h2>

                    {tip.quote.author ? (
                      <blockquote className="rounded-xl bg-[var(--accent-ochre-soft)] px-3.5 py-2.5">
                        <p className="font-serif text-sm italic leading-relaxed text-[var(--text-primary)]">
                          {formatRussianQuote(tip.quote.text)}
                        </p>
                        <footer className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                          — {tip.quote.author}
                        </footer>
                      </blockquote>
                    ) : (
                      <div className="rounded-xl bg-[var(--accent-ochre-soft)] px-3.5 py-2.5">
                        <p className="font-serif text-sm leading-relaxed text-[var(--text-primary)]">
                          {tip.quote.text}
                        </p>
                      </div>
                    )}

                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {tip.advice}
                    </p>

                    {tip.action && onMentorAction && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onMentorAction(tip.action!)}
                        className="w-full justify-between"
                      >
                        <span>{tip.action.label}</span>
                        <ChevronRightIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'articles' && (
          <div className="space-y-2.5">
            {SCHOOL_ARTICLES.map((article) => (
              <Card
                key={article.id}
                tone={article.isFeaturedGuide ? 'ochre' : 'default'}
                padding="md"
                interactive
                onClick={() => {
                  setSelectedArticle(article);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone="neutral">
                        {SCHOOL_CATEGORY_LABELS[article.category]}
                      </Badge>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {article.readingMinutes} мин
                      </span>
                    </div>
                    <h2 className="font-serif text-base font-semibold text-[var(--text-primary)]">
                      {article.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {article.subtitle}
                    </p>
                  </div>
                  <ChevronRightIcon className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {activeTab === 'ladder' && (
          <div className="space-y-4">
            <Card tone="subtle" padding="md">
              <div className="flex items-start gap-3">
                <CompassIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-ochre)]" />
                <div className="space-y-1">
                  <p className="font-serif text-base font-semibold text-[var(--text-primary)]">
                    10 ступеней вхождения в молитву
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    Спокойный ориентир для режима «Первые шаги» — без баллов,
                    соревнований и сроков. Отмечайте освоенные шаги только для
                    себя или просто читайте как карту пути.
                  </p>
                </div>
              </div>
            </Card>

            <div className="space-y-2.5">
              {PRAYER_LADDER_STEPS.map((step) => {
                const checked = completedLadderSet.has(step.id);
                return (
                  <Card
                    key={step.id}
                    tone={checked ? 'ochre' : 'default'}
                    padding="md"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: 'TOGGLE_LADDER_STEP',
                            stepId: step.id,
                          })
                        }
                        aria-pressed={checked}
                        aria-label={`Отметить ступень ${step.stepNumber}: ${step.title}`}
                        className={[
                          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors cursor-pointer',
                          checked
                            ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                            : 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-ochre)]',
                        ].join(' ')}
                      >
                        {checked ? (
                          <CheckIcon className="h-3.5 w-3.5" />
                        ) : (
                          step.stepNumber
                        )}
                      </button>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <h2 className="font-serif text-base font-semibold leading-snug text-[var(--text-primary)]">
                          {step.title}
                        </h2>
                        <p className="text-xs font-medium leading-relaxed text-[var(--text-primary)]">
                          {step.practice}
                        </p>
                        {step.examplePrayer && (
                          <p className="rounded-xl bg-[var(--bg-subtle)] px-3 py-2 font-serif text-xs italic leading-relaxed text-[var(--text-primary)]">
                            {formatRussianQuote(step.examplePrayer)}
                          </p>
                        )}
                        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                          {step.guidance}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
