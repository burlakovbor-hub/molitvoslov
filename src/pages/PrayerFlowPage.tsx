import { useEffect, useMemo, useState } from 'react';
import type { DailyScripture, GlossaryEntry, PrayerFlowStepType } from '../types';
import { resolveDemoSession } from '../data/prayerFlowDemo';
import { resolveReadingsForDateAsync } from '../services/bibleLoader';
import { PRAYER_MODE_META, useAppStore } from '../store';
import { DAILY_SLOT_LABELS } from '../utils/dayContext';
import type { SessionLaunchRequest } from './TodayPage';
import { Button, ChevronLeftIcon, ChevronRightIcon } from '../components/ui';
import { GlossaryEntrySheet } from '../components/prayer/GlossaryEntrySheet';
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
  opening_quote: 'Настрой',
  opening_silence: 'Тишина',
  act_of_offering: 'Предложение',
  prayers_and_psalms: 'Молитвы',
  daily_scripture: 'Писание',
  intercession: 'Помянник',
  own_words: 'Своими словами',
  closing_silence: 'Завершение',
};

export function PrayerFlowPage({ session, onBack }: PrayerFlowPageProps) {
  const { state, dispatch } = useAppStore();
  const {
    language,
    readingStyle,
    timerConfig,
    openingSilenceSec,
    closingSilenceSec,
    showBreathFormatting,
    showPastoralRemarks,
    highlightCslGlossaryWords,
  } = state.preferences;

  const resolved = useMemo(() => resolveDemoSession(session), [session]);
  const modeMeta = PRAYER_MODE_META[session.mode];
  const sessionTitle = `${modeMeta.label} · ${DAILY_SLOT_LABELS[session.slot]}`;

  const [viewMode, setViewMode] = useState<PrayerViewMode>('steps');
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedGlossaryEntry, setSelectedGlossaryEntry] =
    useState<GlossaryEntry | null>(null);
  const [isReadingSettingsOpen, setIsReadingSettingsOpen] = useState(false);
  const [intercessionMarked, setIntercessionMarked] = useState(false);
  const [asyncReadings, setAsyncReadings] = useState<{
    gospel: DailyScripture;
    apostle: DailyScripture;
  } | null>(null);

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
    setRemainingTimerSec(timerConfig.targetMinutes * 60);
    setTimerNoticeDismissed(false);
    setIsTimerPaused(false);
  }, [timerConfig.targetMinutes, readingStyle]);

  useEffect(() => {
    if (readingStyle !== 'by_timer' || isTimerPaused || remainingTimerSec <= 0) {
      return;
    }

    const interval = window.setInterval(() => {
      setRemainingTimerSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [readingStyle, isTimerPaused, remainingTimerSec]);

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
        return (
          <ActOfOfferingStep
            prompt={resolved.offeringPrompt}
            onSavedAndAdvance={viewMode === 'steps' ? goNextStep : undefined}
          />
        );

      case 'prayers_and_psalms':
        return (
          <PrayersAndPsalmsStep
            items={resolved.resolvedItems}
            language={language}
            showBreathFormatting={showBreathFormatting}
            showPastoralRemarks={showPastoralRemarks}
            highlightCslGlossaryWords={highlightCslGlossaryWords}
            glossary={resolved.glossary}
            onSelectGlossaryEntry={setSelectedGlossaryEntry}
          />
        );

      case 'daily_scripture': {
        const primaryScripture =
          session.mode !== 'hard_times' && asyncReadings
            ? asyncReadings.gospel
            : resolved.scripture;
        const secondaryScripture =
          session.mode !== 'hard_times' &&
          asyncReadings &&
          resolved.secondaryScripture
            ? asyncReadings.apostle
            : resolved.secondaryScripture;

        return primaryScripture ? (
          <DailyScriptureStep
            scripture={primaryScripture}
            secondaryScripture={secondaryScripture}
            language={language}
            showBreathFormatting={showBreathFormatting}
            showPastoralRemarks={showPastoralRemarks}
            highlightCslGlossaryWords={highlightCslGlossaryWords}
            glossary={resolved.glossary}
            onSelectGlossaryEntry={setSelectedGlossaryEntry}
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
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-[var(--bg-canvas)] sm:border-x sm:border-[var(--border-soft)]">
      <PrayerReadingHeader
        title={sessionTitle}
        language={language}
        viewMode={viewMode}
        stepIndex={stepIndex}
        totalSteps={resolved.steps.length}
        currentStepLabel={STEP_LABELS[currentStep]}
        onBack={onBack}
        onToggleLanguage={() => dispatch({ type: 'TOGGLE_LANGUAGE' })}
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
          <div className="space-y-5">
            {resolved.steps.map((step) => {
              const content = renderStep(step);
              if (!content) return null;
              return (
                <section key={step} id={`step-${step}`} className="scroll-mt-24">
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

      <GlossaryEntrySheet
        entry={selectedGlossaryEntry}
        onClose={() => setSelectedGlossaryEntry(null)}
      />

      <ReadingSettingsSheet
        open={isReadingSettingsOpen}
        onClose={() => setIsReadingSettingsOpen(false)}
      />
    </div>
  );
}
