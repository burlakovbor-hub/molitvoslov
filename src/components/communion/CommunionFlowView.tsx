import { useEffect, useRef, useState } from 'react';
import type {
  CommunionPrepLevel,
  PrayerItem,
  PsalmEntry,
  SilenceDurationSec,
} from '../../types';
import {
  BEFORE_CHALICE_FOOTER_NOTE,
  BEFORE_CHALICE_QUESTIONS,
  COMMUNION_ENCOUNTER_GOSPELS,
  COMMUNION_PRAYERS,
  COMMUNION_PREP_RULES,
  getCommunionPsalmNote,
} from '../../data/communion';
import { PSALMS_BY_ID } from '../../data/psalms';
import { useAppStore } from '../../store';
import { useBackButtonHandler } from '../../services/nativeBridge';
import {
  playGentleSilenceBell,
  triggerSilenceEndSignal,
  unlockSilenceAudio,
} from '../../utils/silenceSignal';
import {
  Badge,
  BookOpenIcon,
  Button,
  Card,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  RubricLabel,
  StoneDivider,
  VolumeIcon,
  VolumeOffIcon,
} from '../ui';
import {
  BreathTextRenderer,
  PastoralRemarkCallout,
} from '../prayer/BreathTextRenderer';
import {
  PrayerReadingHeader,
  type PrayerViewMode,
} from '../prayer/PrayerReadingHeader';
import { ReadingSettingsSheet } from '../prayer/ReadingSettingsSheet';

export interface CommunionFlowLaunchRequest {
  level: CommunionPrepLevel;
  gospelIndex: number;
  prayerIds: string[];
}

interface CommunionFlowViewProps {
  request: CommunionFlowLaunchRequest;
  onExit: () => void;
  onComplete?: () => void;
}

type CommunionStepId =
  | 'silence'
  | 'psalms'
  | 'gospel'
  | 'before_chalice'
  | 'prayers'
  | 'closing';

const COMMUNION_STEPS: CommunionStepId[] = [
  'silence',
  'psalms',
  'gospel',
  'before_chalice',
  'prayers',
  'closing',
];

const COMMUNION_STEP_LABELS: Record<CommunionStepId, string> = {
  silence: 'Тихая пауза',
  psalms: 'Псалмы',
  gospel: 'Евангелие',
  before_chalice: 'Перед Чашей',
  prayers: 'Молитвы',
  closing: 'Завершение',
};

const OPENING_SILENCE_CHOICES: { value: 30 | 60 | 120; label: string }[] = [
  { value: 30, label: '30 сек' },
  { value: 60, label: '1 мин' },
  { value: 120, label: '2 мин' },
];

const CLOSING_SILENCE_CHOICES: { value: 30 | 60; label: string }[] = [
  { value: 30, label: '30 сек' },
  { value: 60, label: '1 мин' },
];

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function CommunionSilenceTimer({
  variant,
  defaultDurationSec,
  isStepView,
  onAdvance,
  onComplete,
}: {
  variant: 'opening' | 'closing';
  defaultDurationSec: SilenceDurationSec;
  isStepView: boolean;
  onAdvance?: () => void;
  onComplete?: () => void;
}) {
  const { state, dispatch } = useAppStore();
  const { silenceBellEnabled } = state.preferences;

  const isOpening = variant === 'opening';
  const initialSec = isOpening
    ? defaultDurationSec === 0
      ? 60
      : defaultDurationSec
    : defaultDurationSec >= 60
      ? 60
      : 30;

  const [durationSec, setDurationSec] = useState<number>(initialSec);
  const [remainingSec, setRemainingSec] = useState<number>(initialSec);
  const [isRunning, setIsRunning] = useState(false);
  const hasVibratedRef = useRef(false);

  useEffect(() => {
    if (!isRunning || remainingSec <= 0) return;

    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (!hasVibratedRef.current) {
            hasVibratedRef.current = true;
            void triggerSilenceEndSignal({
              soundEnabled: silenceBellEnabled,
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, remainingSec, silenceBellEnabled]);

  const handleSelectDuration = (next: number) => {
    hasVibratedRef.current = false;
    setIsRunning(false);
    setDurationSec(next);
    setRemainingSec(next);
  };

  const handleReset = () => {
    hasVibratedRef.current = false;
    setIsRunning(false);
    setRemainingSec(durationSec);
  };

  const finished = remainingSec === 0;
  const bellActive = silenceBellEnabled;
  const choices = isOpening ? OPENING_SILENCE_CHOICES : CLOSING_SILENCE_CHOICES;

  return (
    <Card tone={isOpening ? 'default' : 'ochre'} variant="stone" padding="lg">
      <div className="relative flex flex-col items-center space-y-5 text-center">
        <button
          type="button"
          onClick={() => {
            const nextEnabled = !silenceBellEnabled;
            unlockSilenceAudio();
            dispatch({
              type: 'UPDATE_PREFERENCES',
              patch: { silenceBellEnabled: nextEnabled },
            });
            if (nextEnabled) {
              void playGentleSilenceBell();
            }
          }}
          aria-pressed={silenceBellEnabled}
          aria-label={
            silenceBellEnabled
              ? 'Выключить мягкий звон в конце тишины'
              : 'Включить мягкий звон в конце тишины'
          }
          className={[
            'absolute right-0 top-0 flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer',
            bellActive
              ? 'border-[var(--accent-ochre)]/50 bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
              : 'border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-muted)]',
          ].join(' ')}
        >
          {bellActive ? (
            <VolumeIcon className="h-4 w-4" />
          ) : (
            <VolumeOffIcon className="h-4 w-4" />
          )}
        </button>

        <div className="space-y-1.5 px-8">
          <RubricLabel>
            {isOpening ? 'Тихая пауза перед правилом' : 'Завершающая тишина'}
          </RubricLabel>
          <p className="font-serif text-base leading-relaxed text-[var(--text-primary)]">
            {isOpening
              ? 'Оставьте спешку и побудьте минуту в тишине перед Встречей со Христом.'
              : 'Сохраните эту тишину в сердце — Господь уже ждёт вас у Своей Чаши.'}
          </p>
        </div>

        <div className="relative flex h-36 w-36 items-center justify-center">
          <div
            className={[
              'absolute inset-0 rounded-full border-2 border-[var(--accent-slate)]/45 bg-[var(--accent-slate-soft)]/50 transition-colors',
              isRunning ? 'animate-breathe-ring' : '',
              finished ? 'border-[var(--accent-ochre)] animate-silence-done-pulse' : '',
            ].join(' ')}
          />
          <div className="relative z-10 flex flex-col items-center">
            <span className="font-serif text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
              {finished
                ? isOpening
                  ? 'Тишина'
                  : 'Аминь'
                : formatTimer(remainingSec)}
            </span>
            <span className="mt-1 text-[11px] text-[var(--text-muted)]">
              {finished
                ? isOpening
                  ? 'можно переходить к псалмам'
                  : 'мир в душе'
                : isRunning
                  ? 'идёт тишина'
                  : 'можно закрыть глаза'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] p-1">
          {choices.map((choice) => {
            const active = durationSec === choice.value;
            return (
              <button
                key={choice.value}
                type="button"
                onClick={() => handleSelectDuration(choice.value)}
                className={[
                  'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]',
                ].join(' ')}
              >
                {choice.label}
              </button>
            );
          })}
        </div>

        <div className="w-full space-y-2.5 pt-1">
          {!finished ? (
            <Button
              variant={isRunning ? 'secondary' : 'ochre'}
              size="lg"
              fullWidth
              onClick={() => {
                if (!isRunning) {
                  unlockSilenceAudio();
                }
                hasVibratedRef.current = false;
                setIsRunning((prev) => !prev);
              }}
            >
              {isRunning ? (
                <>
                  <PauseIcon className="h-4 w-4" />
                  Пауза
                </>
              ) : (
                <>
                  <PlayIcon className="h-4 w-4" />
                  Начать тишину
                </>
              )}
            </Button>
          ) : isOpening && isStepView && onAdvance ? (
            <Button variant="ochre" size="lg" fullWidth onClick={onAdvance}>
              Перейти к псалмам
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={handleReset}>
              <RotateCcwIcon className="h-3.5 w-3.5" />
              Повторить тишину
            </Button>
          )}

          {isOpening && !finished && isStepView && onAdvance && (
            <Button variant="ghost" size="sm" fullWidth onClick={onAdvance}>
              Пропустить
            </Button>
          )}
        </div>

        {!isOpening && onComplete && (
          <div className="w-full space-y-3 border-t border-[var(--border-soft)] pt-4">
            <p className="font-serif text-xl font-semibold text-[var(--text-primary)]">
              С миром ко Святой Чаше
            </p>
            <Button variant="primary" size="lg" fullWidth onClick={onComplete}>
              Завершить правило
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

export function CommunionFlowView({
  request,
  onExit,
  onComplete,
}: CommunionFlowViewProps) {
  const { state, dispatch } = useAppStore();
  const {
    prayerViewMode,
    openingSilenceSec,
    closingSilenceSec,
    showBreathFormatting,
    showPastoralRemarks,
  } = state.preferences;

  const activeRule =
    COMMUNION_PREP_RULES[request.level] ?? COMMUNION_PREP_RULES.quiet_encounter;

  const psalms: PsalmEntry[] = activeRule.psalmRefs
    .map((ref) => PSALMS_BY_ID[ref.psalmId])
    .filter((item): item is PsalmEntry => Boolean(item));

  const prayers: PrayerItem[] = request.prayerIds
    .map((id) => COMMUNION_PRAYERS[id])
    .filter((item): item is PrayerItem => Boolean(item));

  const viewMode: PrayerViewMode = prayerViewMode;
  const setViewMode = (nextMode: PrayerViewMode) => {
    dispatch({
      type: 'UPDATE_PREFERENCES',
      patch: { prayerViewMode: nextMode },
    });
  };
  const [stepIndex, setStepIndex] = useState(0);
  const [gospelIndex, setGospelIndex] = useState<number>(request.gospelIndex);
  const [isReadingSettingsOpen, setIsReadingSettingsOpen] = useState(false);
  const [isExitConfirmOpen, setIsExitConfirmOpen] = useState(false);

  const activeGospel =
    COMMUNION_ENCOUNTER_GOSPELS[gospelIndex] ?? COMMUNION_ENCOUNTER_GOSPELS[0];

  useBackButtonHandler(true, () => {
    if (isReadingSettingsOpen) {
      setIsReadingSettingsOpen(false);
    } else if (isExitConfirmOpen) {
      setIsExitConfirmOpen(false);
    } else {
      setIsExitConfirmOpen(true);
    }
  });

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const currentStep = COMMUNION_STEPS[stepIndex] ?? COMMUNION_STEPS[0];
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex >= COMMUNION_STEPS.length - 1;

  const goNextStep = () => {
    setStepIndex((prev) => Math.min(COMMUNION_STEPS.length - 1, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goPrevStep = () => {
    setStepIndex((prev) => Math.max(0, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderStep = (step: CommunionStepId) => {
    switch (step) {
      case 'silence':
        return (
          <CommunionSilenceTimer
            variant="opening"
            defaultDurationSec={openingSilenceSec}
            isStepView={viewMode === 'steps'}
            onAdvance={goNextStep}
          />
        );

      case 'psalms':
        return (
          <div className="space-y-6">
            {psalms.map((psalm, idx) => {
              const isFav = state.favoritePsalmIds.includes(psalm.id);
              const eucharisticNote = getCommunionPsalmNote(psalm.id);

              return (
                <div key={psalm.id} className="space-y-5">
                  {idx > 0 && <StoneDivider variant="triad" />}
                  <article className="space-y-4 px-1">
                    <header className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <RubricLabel>Псалом {psalm.numberLxx}</RubricLabel>
                          {psalm.numberMasoretic &&
                            psalm.numberMasoretic !== psalm.numberLxx && (
                              <span className="text-[11px] text-[var(--text-muted)]">
                                (в синодальном — {psalm.numberMasoretic})
                              </span>
                            )}
                        </div>
                        <h2 className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)]">
                          {psalm.title.ru}
                        </h2>
                        {psalm.translationCredit && (
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {psalm.translationCredit}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: 'TOGGLE_FAVORITE_PSALM',
                            psalmId: psalm.id,
                          })
                        }
                        aria-pressed={isFav}
                        aria-label={
                          isFav
                            ? `Убрать псалом ${psalm.numberLxx} из избранного`
                            : `Добавить псалом ${psalm.numberLxx} в избранное`
                        }
                        className={[
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                          isFav
                            ? 'border-[var(--accent-rubric)] bg-[var(--accent-rubric-soft)] text-[var(--accent-rubric)]'
                            : 'border-[var(--border-soft)] bg-[var(--bg-card)]/80 text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                        ].join(' ')}
                      >
                        <HeartIcon
                          className="h-4 w-4"
                          fill={isFav ? 'currentColor' : 'none'}
                        />
                      </button>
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
                      stanzas={psalm.stanzas}
                      showBreathFormatting={showBreathFormatting}
                      showPastoralRemarks={showPastoralRemarks}
                      dropCap
                    />
                  </article>
                </div>
              );
            })}
          </div>
        );

      case 'gospel':
        return (
          <div className="space-y-4 px-1">
            <header className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpenIcon className="h-4 w-4 text-[var(--accent-rubric)]" />
                  <RubricLabel>Евангелие о Встрече</RubricLabel>
                </div>
                <Badge tone="slate">{activeGospel.reference}</Badge>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                {activeGospel.bookTitle}
              </p>
              <h2 className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)]">
                {activeGospel.title}
              </h2>
            </header>

            <Card tone="ochre" variant="stone" padding="sm">
              <div className="space-y-1.5 px-0.5">
                <RubricLabel>О чём это перед Чашей</RubricLabel>
                <p className="text-[13px] leading-relaxed text-[var(--text-primary)]">
                  {activeGospel.beforeChaliceNote}
                </p>
              </div>
            </Card>

            <BreathTextRenderer
              stanzas={activeGospel.stanzas}
              showBreathFormatting={showBreathFormatting}
              showPastoralRemarks={showPastoralRemarks}
              dropCap
            />

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() =>
                  setGospelIndex(
                    (prev) => (prev + 1) % COMMUNION_ENCOUNTER_GOSPELS.length,
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-ochre)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcwIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
                <span>Другое Евангелие о Встрече</span>
              </button>
            </div>
          </div>
        );

      case 'before_chalice':
        return (
          <Card tone="default" variant="stone" padding="lg">
            <div className="space-y-5">
              <header className="space-y-1.5">
                <RubricLabel>Перед Встречей</RubricLabel>
                <h2 className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)]">
                  Перед Чашей
                </h2>
              </header>

              <ol className="space-y-4">
                {BEFORE_CHALICE_QUESTIONS.map((question, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--border-stone)] bg-[var(--accent-rubric-soft)] font-serif text-xs font-semibold text-[var(--accent-rubric)]"
                    >
                      {idx + 1}
                    </span>
                    <p className="font-serif text-[15px] leading-relaxed text-[var(--text-primary)]">
                      {question}
                    </p>
                  </li>
                ))}
              </ol>

              <StoneDivider variant="triad" />

              <p className="text-center text-xs leading-relaxed text-[var(--text-secondary)]">
                {BEFORE_CHALICE_FOOTER_NOTE}
              </p>
            </div>
          </Card>
        );

      case 'prayers':
        return (
          <div className="space-y-6">
            {prayers.map((prayer, idx) => {
              const isFav = state.favoritePrayerIds.includes(prayer.id);
              return (
                <div key={prayer.id} className="space-y-5">
                  {idx > 0 && <StoneDivider variant="triad" />}
                  <article className="space-y-4 px-1">
                    <header className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <RubricLabel>
                          Молитва {idx + 1} из {prayers.length}
                        </RubricLabel>
                        <h2 className="font-serif text-xl font-semibold leading-snug text-[var(--text-primary)]">
                          {prayer.title.ru}
                        </h2>
                        {prayer.author && (
                          <p className="text-xs text-[var(--text-muted)]">
                            {prayer.author}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: 'TOGGLE_FAVORITE_PRAYER',
                            prayerId: prayer.id,
                          })
                        }
                        aria-pressed={isFav}
                        aria-label={
                          isFav
                            ? `Убрать «${prayer.title.ru}» из избранного`
                            : `Добавить «${prayer.title.ru}» в избранное`
                        }
                        className={[
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                          isFav
                            ? 'border-[var(--accent-rubric)] bg-[var(--accent-rubric-soft)] text-[var(--accent-rubric)]'
                            : 'border-[var(--border-soft)] bg-[var(--bg-card)]/80 text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                        ].join(' ')}
                      >
                        <HeartIcon
                          className="h-4 w-4"
                          fill={isFav ? 'currentColor' : 'none'}
                        />
                      </button>
                    </header>

                    {showPastoralRemarks && prayer.introRemark && (
                      <PastoralRemarkCallout remark={prayer.introRemark} />
                    )}

                    <BreathTextRenderer
                      stanzas={prayer.stanzas}
                      showBreathFormatting={showBreathFormatting}
                      showPastoralRemarks={showPastoralRemarks}
                      dropCap
                    />
                  </article>
                </div>
              );
            })}
          </div>
        );

      case 'closing':
        return (
          <CommunionSilenceTimer
            variant="closing"
            defaultDurationSec={closingSilenceSec}
            isStepView={viewMode === 'steps'}
            onComplete={onComplete ?? onExit}
          />
        );
    }
  };

  return (
    <div className="papyrus-surface mx-auto flex min-h-dvh w-full max-w-lg flex-col sm:border-x sm:border-[var(--border-soft)]">
      <PrayerReadingHeader
        title={`Ко Причастию · ${activeRule.title}`}
        viewMode={viewMode}
        stepIndex={stepIndex}
        totalSteps={COMMUNION_STEPS.length}
        currentStepLabel={COMMUNION_STEP_LABELS[currentStep]}
        onBack={() => setIsExitConfirmOpen(true)}
        onChangeViewMode={(nextMode) => {
          setViewMode(nextMode);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSettings={() => setIsReadingSettingsOpen(true)}
      />

      <main className="flex-1 space-y-5 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4">
        {viewMode === 'steps' ? (
          <div>{renderStep(currentStep)}</div>
        ) : (
          <div className="space-y-6">
            {COMMUNION_STEPS.map((step, index) => (
              <section key={step} id={`communion-step-${step}`} className="scroll-mt-24">
                {index > 0 && <StoneDivider variant="line" className="mb-5" />}
                {renderStep(step)}
              </section>
            ))}
          </div>
        )}
      </main>

      {viewMode === 'steps' && !isLastStep && (
        <footer className="fixed bottom-0 left-1/2 z-20 w-full max-w-lg -translate-x-1/2 border-t border-[var(--border-soft)] bg-[var(--bg-card)]/95 px-4 pt-2.5 pb-safe backdrop-blur-md sm:border-x">
          <div className="flex items-center gap-3">
            {!isFirstStep && (
              <Button variant="secondary" size="md" onClick={goPrevStep}>
                <ChevronLeftIcon className="h-4 w-4" />
                Назад
              </Button>
            )}
            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={goNextStep}
            >
              Дальше · {COMMUNION_STEP_LABELS[COMMUNION_STEPS[stepIndex + 1]]}
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
          </div>
        </footer>
      )}

      <ReadingSettingsSheet
        open={isReadingSettingsOpen}
        onClose={() => setIsReadingSettingsOpen(false)}
      />

      {isExitConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="communion-exit-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-xs space-y-4 rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-5 shadow-xl">
            <div className="space-y-1.5 text-center">
              <h2
                id="communion-exit-dialog-title"
                className="font-serif text-lg font-semibold text-[var(--text-primary)]"
              >
                Выйти из правила?
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Можно спокойно вернуться к подготовке ко Причастию позже.
              </p>
            </div>
            <div className="flex gap-2.5">
              <Button
                variant="secondary"
                size="md"
                fullWidth
                onClick={() => setIsExitConfirmOpen(false)}
              >
                Остаться
              </Button>
              <Button variant="ochre" size="md" fullWidth onClick={onExit}>
                Выйти
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
