import { useState, type ReactNode } from 'react';
import type {
  DailySlot,
  DayOfWeek,
  LiturgicalSeason,
  MentorTipAction,
  PrayerMode,
} from '../types';
import type { SchoolTab } from './SchoolPage';
import { PRAYER_MODE_META, useAppStore } from '../store';
import {
  AMVROSY_SAYINGS,
  AMVROSY_TOPIC_LABELS,
  getDailyAmvrosyIndex,
} from '../data/amvrosySayings';
import { getDayContext, getTimeOfDayInfo, HOUR_DETAILS } from '../utils/dayContext';
import { formatRussianQuote } from '../utils/typography';
import { APP_META } from '../config/appMeta';
import { MentorTipCard } from '../components/mentor/MentorTipCard';
import { ChurchCalendarSheet } from '../components/calendar/ChurchCalendarSheet';
import { SupportSheet } from '../components/SupportSheet';
import {
  Badge,
  Button,
  CalendarIcon,
  Card,
  ChaliceIcon,
  ChevronRightIcon,
  ClockIcon,
  CompassIcon,
  FeatherIcon,
  FlameIcon,
  HeartIcon,
  HelpCircleIcon,
  MoonIcon,
  RotateCcwIcon,
  RubricLabel,
  ShieldHeartIcon,
  StoneDivider,
  SunriseIcon,
  TimerIcon,
} from '../components/ui';

export interface SessionLaunchRequest {
  mode: PrayerMode;
  slot: DailySlot;
  dayOfWeek: DayOfWeek;
  season: LiturgicalSeason;
  date?: Date;
}

interface TodayPageProps {
  lastRegularMode: PrayerMode;
  onOpenModeSelector: () => void;
  onStartSession: (request: SessionLaunchRequest) => void;
  onOpenTimerMode: () => void;
  onOpenLiturgy: () => void;
  onGoToSoulHelp: () => void;
  onOpenAmvrosySayings: () => void;
  onOpenFamilyPrayer: () => void;
  onOpenGuide: () => void;
  onOpenSchoolTab: (tab: SchoolTab) => void;
  onMentorAction: (action: MentorTipAction) => void;
}

type DayPeriod = 'morning' | 'day' | 'evening';

function getDayPeriod(hour: number): DayPeriod {
  if (hour >= 17 || hour < 4) return 'evening';
  if (hour >= 11 && hour < 17) return 'day';
  return 'morning';
}

function getDefaultHourSlot(hour: number): 'hour_3' | 'hour_6' | 'hour_9' {
  if (hour < 11) return 'hour_3';
  if (hour < 14) return 'hour_6';
  return 'hour_9';
}

export function TodayPage({
  lastRegularMode,
  onOpenModeSelector,
  onStartSession,
  onOpenTimerMode,
  onOpenLiturgy,
  onGoToSoulHelp,
  onOpenAmvrosySayings,
  onOpenFamilyPrayer,
  onOpenGuide,
  onOpenSchoolTab,
  onMentorAction,
}: TodayPageProps) {
  const { state, dispatch } = useAppStore();
  const { prayerMode, readingStyle, timerConfig, guideSeen } =
    state.preferences;

  const now = new Date();
  const currentHour = now.getHours();
  const dayPeriod = getDayPeriod(currentHour);

  const [selectedHourSlot, setSelectedHourSlot] = useState<
    'hour_3' | 'hour_6' | 'hour_9'
  >(() => getDefaultHourSlot(currentHour));
  const [isCalendarSheetOpen, setIsCalendarSheetOpen] = useState(false);
  const [isSupportSheetOpen, setIsSupportSheetOpen] = useState(false);
  const [amvrosyIndex, setAmvrosyIndex] = useState<number>(() =>
    getDailyAmvrosyIndex(),
  );

  const activeAmvrosySaying =
    AMVROSY_SAYINGS[amvrosyIndex % AMVROSY_SAYINGS.length];

  const timeInfo = getTimeOfDayInfo(now);
  const dayContext = getDayContext('auto', now);
  const modeMeta = PRAYER_MODE_META[prayerMode];
  const isSpecialMode = prayerMode === 'hard_times' || prayerMode === 'no_strength';

  const activeHour =
    HOUR_DETAILS.find((hour) => hour.slot === selectedHourSlot) ?? HOUR_DETAILS[1];

  const switchModeQuick = (mode: PrayerMode) => {
    dispatch({
      type: 'SET_PRAYER_MODE',
      mode,
      syncSilenceDefaults: true,
    });
  };

  const launch = (slot: DailySlot) => {
    onStartSession({
      mode: prayerMode,
      slot,
      dayOfWeek: dayContext.dayOfWeek,
      season: dayContext.season,
      date: new Date(),
    });
  };

  const renderDurationBadge = (fallbackLabel: string) => {
    if (readingStyle === 'by_timer') {
      return (
        <Badge tone="slate">
          <TimerIcon className="h-3 w-3" />
          По таймеру · {timerConfig.targetMinutes} мин
        </Badge>
      );
    }
    return <Badge tone="neutral">{fallbackLabel}</Badge>;
  };

  const renderOrderedSlots = (
    cards: Record<'morning' | 'day' | 'evening', ReactNode | null>,
  ) => {
    const order: ('morning' | 'day' | 'evening')[] =
      dayPeriod === 'evening'
        ? ['evening', 'day', 'morning']
        : dayPeriod === 'day'
          ? ['day', 'morning', 'evening']
          : ['morning', 'day', 'evening'];
    return order.map((key) => cards[key]).filter(Boolean);
  };

  return (
    <div className="space-y-5">
      <section className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            {dayContext.weekdayLabel}, {dayContext.formattedDate}
          </p>
          <div className="flex items-center gap-1.5">
            <Badge
              tone={
                dayContext.season === 'sunday' ||
                dayContext.season === 'bright_week' ||
                dayContext.season === 'feast'
                  ? 'ochre'
                  : dayContext.season === 'fast' ||
                      dayContext.season === 'great_lent'
                    ? 'slate'
                    : 'neutral'
              }
            >
              {dayContext.seasonLabel}
            </Badge>
            <button
              type="button"
              onClick={() => setIsCalendarSheetOpen(true)}
              aria-label="Открыть церковный календарь и чтения дня"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--accent-ochre)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
            >
              <CalendarIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <h1 className="font-serif text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          {timeInfo.greeting}
        </h1>

        <button
          type="button"
          onClick={() => setIsCalendarSheetOpen(true)}
          className="inline-flex items-center gap-1.5 text-left text-xs font-medium text-[var(--accent-ochre)] hover:underline cursor-pointer"
        >
          <span>{dayContext.liturgicalTitle}</span>
          <ChevronRightIcon className="h-3.5 w-3.5 shrink-0" />
        </button>
      </section>

      {/* Компактный блок «Сегодняшняя мера» + единая строка быстрых пилюль */}
      <section aria-label="Текущая мера молитвы">
        <Card tone={isSpecialMode ? 'crisis' : 'default'} padding="sm">
          <div className="space-y-2.5 p-1">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[0.65rem] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Сегодняшняя мера
                </p>
                <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                  <span className="font-serif text-base font-semibold text-[var(--text-primary)]">
                    {modeMeta.label}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {modeMeta.durationMinutes.min}–{modeMeta.durationMinutes.max} мин
                  </span>
                </div>
              </div>

              <Button
                variant="secondary"
                size="sm"
                className="shrink-0"
                onClick={onOpenModeSelector}
              >
                Сменить меру
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-soft)]/70 pt-2">
              <button
                type="button"
                onClick={() => switchModeQuick('hard_times')}
                aria-pressed={prayerMode === 'hard_times'}
                className={[
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                  prayerMode === 'hard_times'
                    ? 'border-[var(--accent-crisis)] bg-[var(--accent-crisis)] text-white'
                    : 'border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                ].join(' ')}
              >
                Тяжело
              </button>

              <button
                type="button"
                onClick={() => switchModeQuick('no_strength')}
                aria-pressed={prayerMode === 'no_strength'}
                className={[
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                  prayerMode === 'no_strength'
                    ? 'border-[var(--accent-crisis)] bg-[var(--accent-crisis)] text-white'
                    : 'border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                ].join(' ')}
              >
                Нет сил
              </button>

              <button
                type="button"
                onClick={onOpenTimerMode}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-slate)]/40 bg-[var(--accent-slate-soft)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-slate)] cursor-pointer"
              >
                <TimerIcon className="h-3 w-3 text-[var(--accent-slate)]" />
                <span>По таймеру</span>
              </button>

              <button
                type="button"
                onClick={onOpenFamilyPrayer}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-ochre)]/40 bg-[var(--accent-ochre-soft)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ochre)] cursor-pointer"
              >
                <FlameIcon className="h-3 w-3 text-[var(--accent-ochre)]" />
                <span>С детьми</span>
              </button>

              {isSpecialMode && (
                <button
                  type="button"
                  onClick={() => switchModeQuick(lastRegularMode)}
                  className="rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-1 text-xs font-medium text-[var(--accent-ochre)] transition-colors hover:border-[var(--accent-ochre)] cursor-pointer"
                >
                  Вернуться: {PRAYER_MODE_META[lastRegularMode].label}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenLiturgy}
              className="flex w-full items-center justify-between gap-2 border-t border-[var(--border-soft)]/70 pt-2 text-left transition-colors hover:text-[var(--accent-rubric)] cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
                <ChaliceIcon className="h-3.5 w-3.5 text-[var(--accent-rubric)]" />
                <span>В храме · Литургия</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[0.7rem] text-[var(--text-muted)]">
                <span>ЦСЯ · Рус · Столбиками</span>
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </Card>
      </section>

      {!guideSeen && (
        <Card tone="ochre" variant="stone" padding="sm">
          <div className="space-y-2.5 p-1">
            <div className="flex items-start gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-card)] text-[var(--accent-ochre)]">
                <HelpCircleIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="font-serif text-sm font-semibold leading-snug text-[var(--text-primary)]">
                  Путеводитель · Как здесь всё устроено
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Меры, таймер, Помянник, Литургия, Псалтирь, Писание и
                  настройки шрифта
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pt-0.5">
              <Button
                variant="ochre"
                size="sm"
                onClick={onOpenGuide}
              >
                Открыть
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  dispatch({
                    type: 'UPDATE_PREFERENCES',
                    patch: { guideSeen: true },
                  })
                }
              >
                Пропустить
              </Button>
            </div>
          </div>
        </Card>
      )}

      <section aria-label="Суточный ритм" className="space-y-3">
        {prayerMode === 'no_strength' && (
          <Card tone="crisis" padding="lg">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-[var(--accent-crisis)]">
                  Бережный минимум
                </span>
                {renderDurationBadge('2–3 мин')}
              </div>

              <div>
                <h2 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                  Короткая молитва (2–3 мин)
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Когда выжат до дна — достаточно просто побыть перед Богом.
                </p>
              </div>

              <p className="text-xs text-[var(--text-muted)]">
                Тишина · Краткий выдох · 1–2 имени помянника
              </p>

              <Button
                variant="crisis"
                size="lg"
                fullWidth
                onClick={() => launch(timeInfo.defaultSlot)}
              >
                Начать
                <ChevronRightIcon className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        )}

        {prayerMode === 'hard_times' && (
          <div className="space-y-3">
            {renderOrderedSlots({
              morning: (
                <Card
                  key="hard-morning"
                  tone="crisis"
                  padding="md"
                  interactive
                  onClick={() => launch('morning')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <SunriseIcon className="h-4 w-4 text-[var(--accent-crisis)]" />
                        <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                          Утро в скорби
                        </h2>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        Без принуждения к бодрости: честный разговор с Богом с утра.
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Тишина · Псалом утешения · Библейская молитва · Помянник
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {renderDurationBadge('5–8 мин')}
                      <ChevronRightIcon className="h-4 w-4 text-[var(--text-muted)]" />
                    </div>
                  </div>
                </Card>
              ),
              day: (
                <Card
                  key="hard-day"
                  tone="default"
                  padding="md"
                  interactive
                  onClick={() => launch('hour_6')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <ClockIcon className="h-4 w-4 text-[var(--accent-crisis)]" />
                        <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                          Передышка посреди дня
                        </h2>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        Короткая остановка, когда тревога или боль накрывают в делах.
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Тишина · Слово Писания · Кризисная молитва
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {renderDurationBadge('3–5 мин')}
                      <ChevronRightIcon className="h-4 w-4 text-[var(--text-muted)]" />
                    </div>
                  </div>
                </Card>
              ),
              evening: (
                <Card
                  key="hard-evening"
                  tone="crisis"
                  padding="md"
                  interactive
                  onClick={() => launch('evening')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <MoonIcon className="h-4 w-4 text-[var(--accent-crisis)]" />
                        <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                          Вечер в тишине
                        </h2>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        Отдать прожитый день и тяжесть в руки Божии перед сном.
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Тишина · Скорбный псалом · Помянник · Завершение
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {renderDurationBadge('5–10 мин')}
                      <ChevronRightIcon className="h-4 w-4 text-[var(--text-muted)]" />
                    </div>
                  </div>
                </Card>
              ),
            })}
          </div>
        )}

        {prayerMode === 'first_steps' && (
          <div className="space-y-3">
            {renderOrderedSlots({
              morning: (
                <Card
                  key="fs-morning"
                  tone="default"
                  padding="md"
                  interactive
                  onClick={() => launch('morning')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <SunriseIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
                        <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                          Утро
                        </h2>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        Спокойное вхождение в день без перегрузки.
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Тишина 1 мин · Псалом или песнь · «Отче наш» · Евангелие дня
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {renderDurationBadge('6–8 мин')}
                      <ChevronRightIcon className="h-4 w-4 text-[var(--text-muted)]" />
                    </div>
                  </div>
                </Card>
              ),
              day: null,
              evening: (
                <Card
                  key="fs-evening"
                  tone="default"
                  padding="md"
                  interactive
                  onClick={() => launch('evening')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <MoonIcon className="h-4 w-4 text-[var(--accent-slate)]" />
                        <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                          Вечер
                        </h2>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        Благодарение за день, Апостол дня и мирный сон.
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Тишина 1 мин · Псалом или песнь · «Отче наш» · Апостол дня
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {renderDurationBadge('6–8 мин')}
                      <ChevronRightIcon className="h-4 w-4 text-[var(--text-muted)]" />
                    </div>
                  </div>
                </Card>
              ),
            })}
          </div>
        )}

        {(prayerMode === 'living_rhythm' || prayerMode === 'deep_rhythm') && (
          <div className="space-y-3">
            {renderOrderedSlots({
              morning: (
                <Card
                  key="reg-morning"
                  tone="default"
                  padding="md"
                  interactive
                  onClick={() => launch('morning')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <SunriseIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
                        <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                          Утро
                        </h2>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {prayerMode === 'deep_rhythm'
                          ? 'Два псалма, библейская молитва, Символ веры, молитвы святых и Евангелие.'
                          : 'Псалом, библейская молитва, молитвы святых, Евангелие дня и Помянник.'}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {prayerMode === 'deep_rhythm'
                          ? 'Тишина · 2 псалма · Символ веры · Евангелие и Апостол · Помянник'
                          : 'Тишина · Псалом · Библейская · Святые · Евангелие · Помянник'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {renderDurationBadge(
                        prayerMode === 'deep_rhythm' ? '20–25 мин' : '12–15 мин',
                      )}
                      <ChevronRightIcon className="h-4 w-4 text-[var(--text-muted)]" />
                    </div>
                  </div>
                </Card>
              ),
              day: (
                <Card key="reg-day" tone="default" padding="md">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ClockIcon className="h-4 w-4 text-[var(--accent-slate)]" />
                        <h2 className="font-serif text-base font-semibold text-[var(--text-primary)]">
                          День · Часы
                        </h2>
                      </div>
                      {renderDurationBadge('2–4 мин')}
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--bg-subtle)] p-1">
                      {HOUR_DETAILS.map((hour) => {
                        const active = hour.slot === selectedHourSlot;
                        return (
                          <button
                            key={hour.slot}
                            type="button"
                            onClick={() => setSelectedHourSlot(hour.slot)}
                            className={[
                              'rounded-lg py-1.5 text-xs font-medium transition-all cursor-pointer',
                              active
                                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                            ].join(' ')}
                          >
                            {hour.shortLabel}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--text-primary)]">
                          {activeHour.label}
                        </span>
                        <span className="text-[var(--text-muted)]">
                          {activeHour.timeHint}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {activeHour.meaning}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {activeHour.composition}
                      </p>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      onClick={() => launch(activeHour.slot)}
                    >
                      Начать {activeHour.shortLabel.toLowerCase()}
                      <ChevronRightIcon className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              ),
              evening: (
                <Card
                  key="reg-evening"
                  tone="default"
                  padding="md"
                  interactive
                  onClick={() => launch('evening')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <MoonIcon className="h-4 w-4 text-[var(--accent-slate)]" />
                        <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                          Вечер
                        </h2>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {prayerMode === 'deep_rhythm'
                          ? 'Два псалма, молитва Христа (Ин. 17) или Манассии, молитвы святых и Апостол.'
                          : 'Псалом, библейская молитва, молитвы святых, Апостол дня и мирный сон.'}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {prayerMode === 'deep_rhythm'
                          ? 'Тишина · 2 псалма · Ин. 17 · Апостол и Евангелие · Помянник'
                          : 'Тишина · Псалом · Библейская · Святые · Апостол · Помянник'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      {renderDurationBadge(
                        prayerMode === 'deep_rhythm' ? '20–25 мин' : '12–15 мин',
                      )}
                      <ChevronRightIcon className="h-4 w-4 text-[var(--text-muted)]" />
                    </div>
                  </div>
                </Card>
              ),
            })}
          </div>
        )}
      </section>

      <StoneDivider variant="line" className="py-0.5" />

      <section aria-label="Слово дня прп. Амвросия Оптинского">
        <Card tone="ochre" variant="stone" padding="md">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <RubricLabel>Слово дня · прп. Амвросий Оптинский</RubricLabel>
              <Badge tone="neutral">
                {AMVROSY_TOPIC_LABELS[activeAmvrosySaying.topic]}
              </Badge>
            </div>

            <blockquote className="font-serif text-[0.95rem] italic leading-relaxed text-[var(--text-primary)]">
              {formatRussianQuote(activeAmvrosySaying.text)}
            </blockquote>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)]/80 pt-2.5">
              <button
                type="button"
                onClick={() =>
                  setAmvrosyIndex((prev) => (prev + 1) % AMVROSY_SAYINGS.length)
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcwIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
                Другое слово
              </button>

              <button
                type="button"
                onClick={onOpenAmvrosySayings}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-ochre)] hover:underline cursor-pointer"
              >
                <span>Все изречения</span>
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </Card>
      </section>

      <section aria-label="Совет наставника">
        <MentorTipCard
          onAction={onMentorAction}
          onOpenAllTips={() => onOpenSchoolTab('tips')}
        />
      </section>

      {prayerMode === 'first_steps' && (
        <section aria-label="Ориентир первых шагов">
          <Card
            tone="subtle"
            padding="md"
            interactive
            onClick={() => onOpenSchoolTab('ladder')}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-card)] text-[var(--accent-ochre)]">
                  <CompassIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-base font-semibold text-[var(--text-primary)]">
                    10 ступеней вхождения в молитву
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Спокойная карта пути для «Первых шагов» — без оценок и спешки
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
            </div>
          </Card>
        </section>
      )}

      <section aria-label="Быстрые действия" className="space-y-2.5 pt-1">
        <Card tone="ochre" padding="md" interactive onClick={onGoToSoulHelp}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-card)] text-[var(--accent-ochre)]">
                <ShieldHeartIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-serif text-base font-semibold text-[var(--text-primary)]">
                  Помощь душе сейчас
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Псалтирь по состояниям и короткие молитвы-стрелы
                </p>
              </div>
            </div>
            <ChevronRightIcon className="h-4 w-4 shrink-0 text-[var(--accent-ochre)]" />
          </div>
        </Card>

        <button
          type="button"
          onClick={() => onOpenSchoolTab('articles')}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-4 py-3 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
        >
          <span className="flex items-center gap-2.5 text-xs font-medium text-[var(--text-primary)]">
            <FeatherIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
            Школа молитвы · советы и памятки
          </span>
          <ChevronRightIcon className="h-4 w-4 text-[var(--text-muted)]" />
        </button>

        {guideSeen && (
          <button
            type="button"
            onClick={onOpenGuide}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-4 py-3 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-xs font-medium text-[var(--text-primary)]">
              <HelpCircleIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
              Путеводитель · Как здесь всё устроено
            </span>
            <ChevronRightIcon className="h-4 w-4 text-[var(--text-muted)]" />
          </button>
        )}

        {APP_META.showSupportSection && APP_META.supportUrl.trim() && (
          <aside
            aria-label="Поддержать проект"
            className="mt-4 mb-2 flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-subtle)]/55 px-5 py-4"
          >
            <div className="min-w-0 space-y-1">
              <p className="inline-flex items-center gap-1.5 font-serif text-sm font-semibold text-[var(--text-primary)]">
                <HeartIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-rubric)]" />
                <span>Поддержать «Молитвенник»</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Всегда бесплатно и без рекламы
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsSupportSheetOpen(true)}
              className="shrink-0 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-medium text-[var(--accent-ochre)] transition-colors hover:border-[var(--accent-ochre)]/60 hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              Поблагодарить →
            </button>
          </aside>
        )}
      </section>

      <SupportSheet
        open={isSupportSheetOpen}
        onClose={() => setIsSupportSheetOpen(false)}
      />

      <ChurchCalendarSheet
        open={isCalendarSheetOpen}
        onClose={() => setIsCalendarSheetOpen(false)}
      />
    </div>
  );
}
