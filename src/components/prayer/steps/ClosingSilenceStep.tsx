import { useEffect, useState } from 'react';
import type { DailySlot, PrayerMode, SilenceDurationSec } from '../../../types';
import { Button, Card, PauseIcon, PlayIcon } from '../../ui';

interface ClosingSilenceStepProps {
  slot: DailySlot;
  mode: PrayerMode;
  defaultDurationSec: SilenceDurationSec;
  onComplete: () => void;
}

const CLOSING_DURATIONS: { value: 30 | 60; label: string }[] = [
  { value: 30, label: '30 сек' },
  { value: 60, label: '1 мин' },
];

function getPeacefulGreeting(slot: DailySlot, mode: PrayerMode): string {
  if (mode === 'hard_times' || mode === 'no_strength') {
    return 'Хорошо, что ты побыл(а) перед Богом';
  }
  if (slot === 'evening') {
    return 'Мирной ночи';
  }
  return 'С Богом в этот день';
}

export function ClosingSilenceStep({
  slot,
  mode,
  defaultDurationSec,
  onComplete,
}: ClosingSilenceStepProps) {
  const initialSec: 30 | 60 = defaultDurationSec >= 60 ? 60 : 30;
  const [durationSec, setDurationSec] = useState<30 | 60>(initialSec);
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

  const handleSelectDuration = (next: 30 | 60) => {
    setIsRunning(false);
    setDurationSec(next);
    setRemainingSec(next);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const peacefulMessage = getPeacefulGreeting(slot, mode);

  return (
    <Card tone="ochre" padding="lg">
      <div className="flex flex-col items-center space-y-5 text-center">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
            Завершающая тишина
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Не торопись сразу возвращаться в поток дел. Побудь немного в покое.
          </p>
        </div>

        <div className="relative flex h-28 w-28 items-center justify-center">
          <div
            className={[
              'absolute inset-0 rounded-full border-2 border-[var(--accent-ochre)]/45 bg-[var(--bg-card)]/80',
              isRunning ? 'animate-breathe-ring' : '',
            ].join(' ')}
          />
          <span className="relative z-10 font-serif text-xl font-semibold text-[var(--text-primary)] tabular-nums">
            {remainingSec === 0 ? 'Аминь' : formatTimer(remainingSec)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-[var(--bg-card)] p-1">
            {CLOSING_DURATIONS.map((choice) => (
              <button
                key={choice.value}
                type="button"
                onClick={() => handleSelectDuration(choice.value)}
                className={[
                  'rounded-full px-2.5 py-1 text-xs font-medium cursor-pointer',
                  durationSec === choice.value
                    ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)]',
                ].join(' ')}
              >
                {choice.label}
              </button>
            ))}
          </div>

          {remainingSec > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsRunning((prev) => !prev)}
            >
              {isRunning ? (
                <>
                  <PauseIcon className="h-3.5 w-3.5" />
                  Пауза
                </>
              ) : (
                <>
                  <PlayIcon className="h-3.5 w-3.5" />
                  Тишина
                </>
              )}
            </Button>
          )}
        </div>

        <div className="w-full space-y-3 border-t border-[var(--border-soft)] pt-4">
          <p className="font-serif text-xl font-semibold text-[var(--text-primary)]">
            {peacefulMessage}
          </p>
          <Button variant="primary" size="lg" fullWidth onClick={onComplete}>
            Вернуться на главный экран
          </Button>
        </div>
      </div>
    </Card>
  );
}
