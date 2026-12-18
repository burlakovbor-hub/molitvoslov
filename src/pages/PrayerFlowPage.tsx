import { useEffect, useMemo, useRef, useState } from 'react';
import type { DailyScripture, PrayerFlowStepType } from '../types';
import { resolveDemoSession } from '../data/prayerFlowDemo';
import { resolveReadingsForDateAsync } from '../services/bibleLoader';
import { useBackButtonHandler } from '../services/nativeBridge';
import { PRAYER_MODE_META, useAppStore } from '../store';
import { DAILY_SLOT_LABELS } from '../utils/dayContext';
import { triggerSilenceEndSignal } from '../utils/silenceSignal';
import type { SessionLaunchRequest } from './TodayPage';
import {
  Button,
  ChevronLeftIcon,
  ChevronRightIcon,
  StoneDivider,
} from '../components/ui';
import {
  PrayerReadingHeader,
  type PrayerViewMode,
} from '../components/prayer/PrayerReadingHeader';
import { ReadingSettingsSheet } from '../components/prayer/ReadingSettingsSheet';
import { TimerBanner } from '../components/prayer/TimerBanner';
import {
  ActOfOfferingStep,
  ClosingSilenceStep,
  DailyScriptureStep,
  IntercessionStep,
  OpeningQuoteStep,
  OpeningSilenceStep,
  OwnWordsStep,
  PrayersAndPsalmsStep,
} from '../components/prayer/steps';

interface PrayerFlowPageProps {
  session: SessionLaunchRequest;
  onBack: () => void;
}

const STEP_LABELS: Record<PrayerFlowStepType, string> = {
  opening_quote: 'Слово',
  opening_silence: 'Тишина',
  act_of_offering: 'Настрой',
  prayers_and_psalms: 'Молитвы',
  daily_scripture: 'Писание',
  intercession: 'Помянник',
  own_words: 'Своими словами',
  closing_silence: 'Завершение',
};

export function PrayerFlowPage({ session, onBack }: PrayerFlowPageProps) {
  const { state, dispatch } = useAppStore();
  const {
    readingStyle,
    prayerViewMode,
    timerConfig,
    openingSilenceSec,
    closingSilenceSec,
    silenceBellEnabled,
    dndDuringPrayer,
    showBreathFormatting,
    showPastoralRemarks,
  } = state.preferences;

  const resolved = useMemo(() => resolveDemoSession(session), [session]);
  const modeMeta = PRAYER_MODE_META[session.mode];
  const sessionTitle = `${modeMeta.label} · ${DAILY_SLOT_LABELS[session.slot]}`;

  const viewMode: PrayerViewMode = prayerViewMode;
  const setViewMode = (nextMode: PrayerViewMode) => {
    dispatch({
      type: 'UPDATE_PREFERENCES',
      patch: { prayerViewMode: nextMode },
    });
  };
  const [stepIndex, setStepIndex] = useState(0);
  const [isReadingSettingsOpen, setIsReadingSettingsOpen] = useState(false);
  const [isExitConfirmOpen, setIsExitConfirmOpen] = useState(false);
  const [intercessionMarked, setIntercessionMarked] = useState(false);
  const [asyncReadings, setAsyncReadings] = useState<{
    gospel: DailyScripture;
    apostle: DailyScripture;
  } | null>(null);
  const timerVibratedRef = useRef(false);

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
  }, [session]);

  useEffect(() => {
    if (
      session.mode === 'hard_times' ||
      !resolved.steps.includes('daily_scripture')
    ) {
      setAsyncReadings(null);
      return;
    }

    let cancelled = false;
    resolveReadingsForDateAsync(session.date ?? new Date()).then((next) => {
      if (!cancelled) {
        setAsyncReadings(next);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [session, resolved.steps]);

  const totalTimerSec = timerConfig.targetMinutes * 60;
  const [remainingTimerSec, setRemainingTimerSec] = useState(totalTimerSec);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [timerNoticeDismissed, setTimerNoticeDismissed] = useState(false);

  useEffect(() => {
    timerVibratedRef.current = false;
    setRemainingTimerSec(timerConfig.targetMinutes * 60);
    setTimerNoticeDismissed(false);
    setIsTimerPaused(false);
  }, [timerConfig.targetMinutes, readingStyle]);

  useEffect(() => {
    if (readingStyle !== 'by_timer' || isTimerPaused || remainingTimerSec <= 0) {
      return;
    }

    const interval = window.setInterval(() => {
      setRemainingTimerSec((prev) => {
        if (prev <= 1) {
          if (!timerVibratedRef.current) {
            timerVibratedRef.current = true;
            void triggerSilenceEndSignal({
              soundEnabled: silenceBellEnabled,
              mutedByDnd: dndDuringPrayer,
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [readingStyle, isTimerPaused, remainingTimerSec, silenceBellEnabled, dndDuringPrayer]);

  const currentStep = resolved.steps[stepIndex] ?? resolved.steps[0];
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex >= resolved.steps.length - 1;

  const goNextStep = () => {
    setStepIndex((prev) => Math.min(resolved.steps.length - 1, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goPrevStep = () => {
    setStepIndex((prev) => Math.max(0, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToClosingSilence = () => {
    setTimerNoticeDismissed(true);
    const closingIdx = resolved.steps.indexOf('closing_silence');
    if (closingIdx >= 0) {
      if (viewMode === 'steps') {
        setStepIndex(closingIdx);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const el = document.getElementById('step-closing_silence');
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleMarkIntercessionPrayed = (ids: string[]) => {
    if (intercessionMarked || ids.length === 0) return;
    dispatch({ type: 'MARK_COMMEMORATIONS_PRAYED', ids });
    setIntercessionMarked(true);
  };

  const renderStep = (step: PrayerFlowStepType) => {
    switch (step) {
      case 'opening_quote':
        return <OpeningQuoteStep quote={resolved.quote} />;

      case 'opening_silence':
        return (
          <OpeningSilenceStep
            defaultDurationSec={openingSilenceSec}
            isStepView={viewMode === 'steps'}
            onAdvance={goNextStep}
          />
        );

      case 'act_of_offering':
        return <ActOfOfferingStep prompt={resolved.offeringPrompt} />;

      case 'prayers_and_psalms':
        return (
          <PrayersAndPsalmsStep
            items={resolved.resolvedItems}
            showBreathFormatting={showBreathFormatting}
            showPastoralRemarks={showPastoralRemarks}
          />
        );

      case 'daily_scripture': {
        const isEveningSlot = session.slot === 'evening';
        const primaryScripture =
          session.mode !== 'hard_times' && asyncReadings
            ? isEveningSlot
              ? asyncReadings.apostle
              : asyncReadings.gospel
            : resolved.scripture;
        const secondaryScripture =
          session.mode !== 'hard_times' &&
          asyncReadings &&
          resolved.secondaryScripture
            ? isEveningSlot
              ? asyncReadings.gospel
              : asyncReadings.apostle
            : resolved.secondaryScripture;

        return primaryScripture ? (
          <DailyScriptureStep
            key={`${session.slot}-${primaryScripture.id}`}
            scripture={primaryScripture}
            secondaryScripture={secondaryScripture}
            compactSecondaryToggle={
              session.mode === 'first_steps' || session.mode === 'living_rhythm'
            }
            showBreathFormatting={showBreathFormatting}
            showPastoralRemarks={showPastoralRemarks}
          />
        ) : null;
      }

      case 'intercession':
        return (
          <IntercessionStep
            mode={session.mode}
            markedPrayed={intercessionMarked}
            onMarkPrayed={handleMarkIntercessionPrayed}
          />
        );

      case 'own_words':
        return <OwnWordsStep />;

      case 'closing_silence':
        return (
          <ClosingSilenceStep
            slot={session.slot}
            mode={session.mode}
            defaultDurationSec={closingSilenceSec}
            onComplete={onBack}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="papyrus-surface mx-auto flex min-h-dvh w-full max-w-lg flex-col sm:border-x sm:border-[var(--border-soft)]">
      <PrayerReadingHeader
        title={sessionTitle}
        viewMode={viewMode}
        stepIndex={stepIndex}
        totalSteps={resolved.steps.length}
        currentStepLabel={STEP_LABELS[currentStep]}
        onBack={() => setIsExitConfirmOpen(true)}
        onChangeViewMode={(nextMode) => {
          setViewMode(nextMode);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSettings={() => setIsReadingSettingsOpen(true)}
      />

      <main className="flex-1 space-y-4 px-4 pb-28 pt-4">
        {readingStyle === 'by_timer' && (
          <TimerBanner
            totalSeconds={totalTimerSec}
            remainingSeconds={remainingTimerSec}
            isPaused={isTimerPaused}
            showRemainingTime={timerConfig.showRemainingTime}
            hasEnded={remainingTimerSec === 0}
            noticeDismissed={timerNoticeDismissed}
            onTogglePause={() => setIsTimerPaused((prev) => !prev)}
            onGoToClosingSilence={goToClosingSilence}
            onDismissNotice={() => setTimerNoticeDismissed(true)}
          />
        )}

        {viewMode === 'steps' ? (
          <div>{renderStep(currentStep)}</div>
        ) : (
          <div className="space-y-6">
            {resolved.steps.map((step, index) => {
              const content = renderStep(step);
              if (!content) return null;
              return (
                <section key={step} id={`step-${step}`} className="scroll-mt-24">
                  {index > 0 && <StoneDivider variant="line" className="mb-5" />}
                  {content}
                </section>
              );
            })}
          </div>
        )}
      </main>

      {viewMode === 'steps' && !isLastStep && (
        <footer className="fixed bottom-0 left-1/2 z-20 w-full max-w-lg -translate-x-1/2 border-t border-[var(--border-soft)] bg-[var(--bg-card)]/95 px-4 pt-2.5 pb-safe backdrop-blur-md sm:border-x">
          <div className="flex items-center gap-3">
            {!isFirstStep && (
              <Button variant="secondary" size="md" onClick={goPrevStep}>
                <ChevronLeftIcon className="h-4 w-4" />
                Предыдущий
              </Button>
            )}
            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={goNextStep}
            >
              Дальше · {STEP_LABELS[resolved.steps[stepIndex + 1]]}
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
          aria-labelledby="prayer-exit-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-xs rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-5 shadow-xl space-y-4">
            <div className="space-y-1.5 text-center">
              <h2
                id="prayer-exit-dialog-title"
                className="font-serif text-lg font-semibold text-[var(--text-primary)]"
              >
                Выйти на главный экран?
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Можно спокойно вернуться к молитве позже — без спешки и
                обязательств.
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
              <Button variant="ochre" size="md" fullWidth onClick={onBack}>
                Выйти
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
