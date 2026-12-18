import { useEffect, useRef, useState } from 'react';
import type { DailySlot, PrayerMode, SilenceDurationSec } from '../../../types';
import { useAppStore } from '../../../store';
import {
  playGentleSilenceBell,
  triggerSilenceEndSignal,
  unlockSilenceAudio,
} from '../../../utils/silenceSignal';
import {
  Button,
  Card,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  VolumeIcon,
  VolumeOffIcon,
} from '../../ui';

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
    return 'Хорошо, что вы побыли перед Богом';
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
  const { state, dispatch } = useAppStore();
  const { silenceBellEnabled } = state.preferences;

  const initialSec: 30 | 60 = defaultDurationSec >= 60 ? 60 : 30;
  const [durationSec, setDurationSec] = useState<30 | 60>(initialSec);
  const [remainingSec, setRemainingSec] = useState<number>(initialSec);
  const [isRunning, setIsRunning] = useState(false);
  const hasSignaledRef = useRef(false);

  useEffect(() => {
    if (!isRunning || remainingSec <= 0) return;

    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (!hasSignaledRef.current) {
            hasSignaledRef.current = true;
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

  const handleSelectDuration = (next: 30 | 60) => {
    hasSignaledRef.current = false;
    setIsRunning(false);
    setDurationSec(next);
    setRemainingSec(next);
  };

  const handleReset = () => {
    hasSignaledRef.current = false;
    setIsRunning(false);
    setRemainingSec(durationSec);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const peacefulMessage = getPeacefulGreeting(slot, mode);
  const finished = remainingSec === 0;
  const bellActive = silenceBellEnabled;

  return (
    <Card tone="ochre" padding="lg">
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
          title={
            silenceBellEnabled
              ? 'Мягкий звон в конце тишины: вкл'
              : 'Мягкий звон в конце тишины: выкл'
          }
          className={[
            'absolute right-0 top-0 flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer',
            bellActive
              ? 'border-[var(--accent-ochre)]/50 bg-[var(--bg-card)] text-[var(--accent-ochre)]'
              : 'border-[var(--border-soft)] bg-[var(--bg-card)]/70 text-[var(--text-muted)]',
          ].join(' ')}
        >
          {bellActive ? (
            <VolumeIcon className="h-4 w-4" />
          ) : (
            <VolumeOffIcon className="h-4 w-4" />
          )}
        </button>

        <div className="space-y-1 px-8">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-ochre)]">
            Завершающая тишина
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Не торопитесь сразу возвращаться в поток дел. Побудьте немного в покое —
            по окончании прозвучит мягкий сигнал.
          </p>
        </div>

        <div className="relative flex h-32 w-32 items-center justify-center">
          <div
            className={[
              'absolute inset-0 rounded-full border-2 border-[var(--accent-ochre)]/45 bg-[var(--bg-card)]/80 transition-colors',
              isRunning ? 'animate-breathe-ring' : '',
              finished ? 'border-[var(--accent-ochre)] animate-silence-done-pulse' : '',
            ].join(' ')}
          />
          <div className="relative z-10 flex flex-col items-center">
            <span className="font-serif text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
              {finished ? 'Аминь' : formatTimer(remainingSec)}
            </span>
            {isRunning && !finished && (
              <span className="mt-0.5 text-[0.7rem] text-[var(--text-muted)]">
                идёт тишина
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-full bg-[var(--bg-card)] p-1">
          {CLOSING_DURATIONS.map((choice) => (
            <button
              key={choice.value}
              type="button"
              onClick={() => handleSelectDuration(choice.value)}
              className={[
                'rounded-full px-3 py-1 text-xs font-medium cursor-pointer',
                durationSec === choice.value
                  ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)]',
              ].join(' ')}
            >
              {choice.label}
            </button>
          ))}
        </div>

        <div className="w-full space-y-2.5">
          {!finished ? (
            <Button
              variant={isRunning ? 'secondary' : 'ochre'}
              size="lg"
              fullWidth
              onClick={() => {
                if (!isRunning) {
                  unlockSilenceAudio();
                }
                hasSignaledRef.current = false;
                setIsRunning((prev) => !prev);
              }}
            >
              {isRunning ? (
                <>
                  <PauseIcon className="h-4 w-4" />
                  Идёт тишина (пауза)
                </>
              ) : (
                <>
                  <PlayIcon className="h-4 w-4" />
                  Начать тишину
                </>
              )}
            </Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={handleReset}>
              <RotateCcwIcon className="h-3.5 w-3.5" />
              Ещё тишина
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
