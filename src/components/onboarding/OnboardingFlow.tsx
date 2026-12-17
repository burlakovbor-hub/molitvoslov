import { useState } from 'react';
import type { PrayerMode, ReadingStyle } from '../../types';
import { PRAYER_MODE_META, useAppStore } from '../../store';
import {
  Badge,
  Button,
  Card,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EmblemMedallion,
  HelpCircleIcon,
  MosaicBorder,
  RubricLabel,
  SparklesIcon,
} from '../ui';
import { HowToUseModal } from '../guide/HowToUseModal';

const REGULAR_MODES: PrayerMode[] = ['first_steps', 'living_rhythm', 'deep_rhythm'];
const SPECIAL_MODES: PrayerMode[] = ['hard_times', 'no_strength'];
const TIMER_PRESETS = [5, 10, 15, 20];

export function OnboardingFlow() {
  const { state, dispatch } = useAppStore();
  const [step, setStep] = useState(0);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  const {
    readingStyle,
    timerConfig,
    prayerMode,
    openingSilenceSec,
    closingSilenceSec,
  } = state.preferences;

  const finishOnboarding = () => {
    dispatch({
      type: 'UPDATE_PREFERENCES',
      patch: { hasCompletedOnboarding: true },
    });
  };

  const setReadingStyle = (nextStyle: ReadingStyle) => {
    dispatch({ type: 'SET_READING_STYLE', style: nextStyle });
  };

  const setPrayerMode = (nextMode: PrayerMode) => {
    dispatch({
      type: 'SET_PRAYER_MODE',
      mode: nextMode,
      syncSilenceDefaults: true,
    });
  };

  const modeMeta = PRAYER_MODE_META[prayerMode];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-[var(--bg-canvas)] px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[calc(1.25rem+env(safe-area-inset-top))] sm:border-x sm:border-[var(--border-soft)]">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5" aria-label={`Шаг ${step + 1} из 4`}>
          {[0, 1, 2, 3].map((index) => (
            <span
              key={index}
              className={[
                'h-1.5 rounded-full transition-all duration-200',
                index === step
                  ? 'w-6 bg-[var(--accent-ochre)]'
                  : index < step
                    ? 'w-3 bg-[var(--accent-ochre)]/45'
                    : 'w-2 bg-[var(--border-strong)]',
              ].join(' ')}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={finishOnboarding}
          className="rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          На главный экран
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-center py-6">
        {step === 0 && (
          <div className="space-y-6">
            <div className="flex flex-col items-center space-y-4 text-center">
              <EmblemMedallion size="lg" />
              <MosaicBorder className="max-w-[220px] rounded-full" />
            </div>

            <div className="space-y-3 text-center">
              <RubricLabel>Молитвенник</RubricLabel>
              <h1 className="font-serif text-2xl font-semibold leading-snug text-[var(--text-primary)] sm:text-[1.75rem]">
                Молитва — это живая встреча и питание души, а не экзамен
              </h1>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Здесь нет гонки за объёмом, «стриков» и штрафов за пропуски.
                Утром открывается Евангелие дня, вечером — Апостол дня с живым
                историческим контекстом, а режим «По таймеру» всегда под рукой в
                один тап с главного экрана.
              </p>
            </div>

            <Card tone="default" variant="stone" padding="md">
              <p className="font-serif text-sm italic leading-relaxed text-[var(--text-primary)]">
                «Ценна не длина правила, а то, что сердце хотя бы на минуту
                остаётся живым и правдивым перед Богом».
              </p>
            </Card>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
                Шаг 2 · Способ молитвы
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                Как тебе ближе проходить правило?
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Способ можно в любой момент переключить в настройках чтения.
              </p>
            </div>

            <section className="space-y-2.5">
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setReadingStyle('by_rule')}
                  className={[
                    'w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer',
                    readingStyle === 'by_rule'
                      ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)]'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card)]',
                  ].join(' ')}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      По структуре правила
                    </span>
                    {readingStyle === 'by_rule' && (
                      <CheckIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Спокойная последовательность: тишина, псалмы, молитвы, Писание и помянник.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setReadingStyle('by_timer')}
                  className={[
                    'w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer',
                    readingStyle === 'by_timer'
                      ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)]'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card)]',
                  ].join(' ')}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      По таймеру времени
                    </span>
                    <Badge tone="slate">метод свт. Феофана</Badge>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Отводишь выбранное время (например, 10 минут) и читаешь не спеша,
                    без тревоги дочитать весь объём.
                  </p>
                </button>

                {readingStyle === 'by_timer' && (
                  <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--bg-subtle)] px-3.5 py-2.5">
                    <span className="text-xs text-[var(--text-secondary)]">Таймер:</span>
                    {TIMER_PRESETS.map((minutes) => (
                      <button
                        key={minutes}
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: 'UPDATE_TIMER_CONFIG',
                            patch: { targetMinutes: minutes },
                          })
                        }
                        className={[
                          'rounded-xl border px-2.5 py-1 text-xs font-medium cursor-pointer',
                          timerConfig.targetMinutes === minutes
                            ? 'border-[var(--accent-ochre)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                            : 'border-[var(--border-soft)] text-[var(--text-secondary)]',
                        ].join(' ')}
                      >
                        {minutes} мин
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
                Шаг 3 · Мера молитвы
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                Выбери ритм на сегодня
              </h2>
            </div>

            <Card tone="ochre" padding="md">
              <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                Это не уровни сложности и не игра. Ритм — это мера по твоим
                сегодняшним силам. Перейти с «Глубокого ритма» на «Первые шаги»,
                «Тяжело» или «Нет сил» в трудный день — не откат назад, а
                трезвость и забота о душе.
              </p>
            </Card>

            <section className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Обычные ритмы
              </p>
              <div className="space-y-2">
                {REGULAR_MODES.map((mode) => {
                  const meta = PRAYER_MODE_META[mode];
                  const active = prayerMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPrayerMode(mode)}
                      className={[
                        'w-full rounded-2xl border p-3 text-left transition-all cursor-pointer',
                        active
                          ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)]'
                          : 'border-[var(--border-soft)] bg-[var(--bg-card)]',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                            {meta.label}
                          </span>
                          <Badge>
                            {meta.durationMinutes.min}–{meta.durationMinutes.max} мин
                          </Badge>
                        </div>
                        {active && (
                          <CheckIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {meta.shortDescription}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Особые состояния
              </p>
              <div className="space-y-2">
                {SPECIAL_MODES.map((mode) => {
                  const meta = PRAYER_MODE_META[mode];
                  const active = prayerMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPrayerMode(mode)}
                      className={[
                        'w-full rounded-2xl border p-3 text-left transition-all cursor-pointer',
                        active
                          ? 'border-[var(--accent-crisis)] bg-[var(--accent-crisis-soft)]'
                          : 'border-[var(--border-soft)] bg-[var(--bg-card)]',
                      ].join(' ')}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-sm font-semibold text-[var(--text-primary)]">
                            {meta.label}
                          </span>
                          <Badge tone="crisis">
                            {mode === 'hard_times'
                              ? 'кризисный режим'
                              : `${meta.durationMinutes.min}–${meta.durationMinutes.max} мин`}
                          </Badge>
                        </div>
                        {active && (
                          <CheckIcon className="h-4 w-4 text-[var(--accent-crisis)]" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {meta.shortDescription}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-slate-soft)] text-[var(--accent-slate)]">
              <SparklesIcon className="h-6 w-6" />
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
                Шаг 4 · Всё готово
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[var(--text-primary)]">
                Можно входить в тишину
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Каждая молитва начинается с тишины (
                {openingSilenceSec > 0 ? `${openingSilenceSec} сек` : 'по желанию'})
                и мягко завершается паузой (
                {closingSilenceSec > 0 ? `${closingSilenceSec} сек` : 'по желанию'})
                с лёгкой вибрацией по окончании — можно стоять с закрытыми
                глазами.
              </p>
            </div>

            <Card tone="default" padding="md">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Твоя отправная настройка
              </p>
              <dl className="mt-3 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--text-secondary)]">Мера</dt>
                  <dd className="font-medium text-[var(--text-primary)]">{modeMeta.label}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[var(--text-secondary)]">Способ</dt>
                  <dd className="font-medium text-[var(--text-primary)]">
                    {readingStyle === 'by_timer'
                      ? `По таймеру (${timerConfig.targetMinutes} мин)`
                      : 'По структуре правила'}
                  </dd>
                </div>
              </dl>
            </Card>

            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={() => setIsGuideOpen(true)}
            >
              <HelpCircleIcon className="h-4 w-4 text-[var(--accent-ochre)]" />
              Как всё устроено
            </Button>
          </div>
        )}
      </div>

      <HowToUseModal open={isGuideOpen} onClose={() => setIsGuideOpen(false)} />

      <div className="flex items-center gap-3 pt-2">
        {step > 0 && (
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setStep((prev) => Math.max(0, prev - 1))}
            aria-label="Назад"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Назад
          </Button>
        )}

        {step < 3 ? (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => setStep((prev) => Math.min(3, prev + 1))}
          >
            Далее
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="ochre" size="lg" fullWidth onClick={finishOnboarding}>
            Открыть Молитвенник
          </Button>
        )}
      </div>
    </div>
  );
}
