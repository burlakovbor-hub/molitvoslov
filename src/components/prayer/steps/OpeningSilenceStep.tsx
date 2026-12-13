import { useEffect, useState } from 'react';
import type { SilenceDurationSec } from '../../../types';
import { Button, Card, PauseIcon, PlayIcon, RotateCcwIcon } from '../../ui';

interface OpeningSilenceStepProps {
  defaultDurationSec: SilenceDurationSec;
  isStepView: boolean;
  onAdvance?: () => void;
}

const SILENCE_CHOICES: { value: 30 | 60 | 120; label: string }[] = [
  { value: 30, label: '30 сек' },
  { value: 60, label: '1 мин' },
  { value: 120, label: '2 мин' },
];

export function OpeningSilenceStep({
  defaultDurationSec,
  isStepView,
  onAdvance,
}: OpeningSilenceStepProps) {
  const initialSec: 30 | 60 | 120 =
    defaultDurationSec === 0 ? 30 : defaultDurationSec;
  const [durationSec, setDurationSec] = useState<30 | 60 | 120>(initialSec);
  const [remainingSec, setRemainingSec] = useState<number>(initialSec);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning || remainingSec <= 0) return;

    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, remainingSec]);

  const handleSelectDuration = (next: 30 | 60 | 120) => {
    setIsRunning(false);
    setDurationSec(next);
    setRemainingSec(next);
  };

  const handleReset = () => {
    setIsRunning(false);
    setRemainingSec(durationSec);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const finished = remainingSec === 0;

  return (
    <Card tone="default" padding="lg">
      <div className="flex flex-col items-center space-y-5 text-center">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Тишина на входе
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Опусти плечи, сделай спокойный вдох и выдохни суету этого дня.
          </p>
        </div>

        <div className="relative flex h-36 w-36 items-center justify-center">
          <div
            className={[
              'absolute inset-0 rounded-full border-2 border-[var(--accent-ochre)]/45 bg-[var(--accent-ochre-soft)]/55',
              isRunning ? 'animate-breathe-ring' : '',
            ].join(' ')}
          />
          <div className="relative z-10 flex flex-col items-center">
            <span className="font-serif text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
              {finished ? 'Тишина' : formatTimer(remainingSec)}
            </span>
            <span className="mt-1 text-[11px] text-[var(--text-muted)]">
              {finished
                ? 'можно начинать'
                : isRunning
                  ? 'просто будь здесь'
                  : 'нажми старт'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] p-1">
          {SILENCE_CHOICES.map((choice) => {
            const active = durationSec === choice.value;
            return (
              <button
                key={choice.value}
                type="button"
                onClick={() => handleSelectDuration(choice.value)}
                className={[
                  'rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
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

        <div className="flex w-full flex-wrap items-center justify-center gap-2">
          {!finished ? (
            <Button
              variant="secondary"
              size="md"
              onClick={() => setIsRunning((prev) => !prev)}
            >
              {isRunning ? (
                <>
                  <PauseIcon className="h-4 w-4" />
                  Пауза
                </>
              ) : (
                <>
                  <PlayIcon className="h-4 w-4" />
                  Побыть в тишине
                </>
              )}
            </Button>
          ) : (
            <Button variant="secondary" size="md" onClick={handleReset}>
              <RotateCcwIcon className="h-4 w-4" />
              Повторить
            </Button>
          )}

          {isStepView && onAdvance && (
            <Button variant="ochre" size="md" onClick={onAdvance}>
              {finished ? 'Начать молитву' : 'Пропустить'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
