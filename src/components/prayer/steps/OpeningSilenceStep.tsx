import { useEffect, useRef, useState } from 'react';
import type { SilenceDurationSec } from '../../../types';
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
  const { state, dispatch } = useAppStore();
  const { silenceBellEnabled } = state.preferences;

  const initialSec: 30 | 60 | 120 =
    defaultDurationSec === 0 ? 60 : defaultDurationSec;
  const [durationSec, setDurationSec] = useState<30 | 60 | 120>(initialSec);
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

  const handleSelectDuration = (next: 30 | 60 | 120) => {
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

  const finished = remainingSec === 0;
  const bellActive = silenceBellEnabled;

  return (
    <Card tone="default" padding="lg">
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

        <div className="space-y-1 px-8">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Тишина на входе
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Опустите плечи, сделайте спокойный вдох и выдохните суету. По окончании
            прозвучит мягкий сигнал — можно закрыть глаза.
          </p>
        </div>

        <div className="relative flex h-40 w-40 items-center justify-center">
          <div
            className={[
              'absolute inset-0 rounded-full border-2 border-[var(--accent-ochre)]/45 bg-[var(--accent-ochre-soft)]/55 transition-colors',
              isRunning ? 'animate-breathe-ring' : '',
              finished ? 'border-[var(--accent-ochre)] animate-silence-done-pulse' : '',
            ].join(' ')}
          />
          <div className="relative z-10 flex flex-col items-center">
            <span className="font-serif text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
              {finished ? 'Тишина' : formatTimer(remainingSec)}
            </span>
            <span className="mt-1 text-[0.7rem] text-[var(--text-muted)]">
              {finished
                ? 'можно начинать'
                : isRunning
                  ? 'идёт тишина'
                  : 'можно закрыть глаза'}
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
          ) : isStepView && onAdvance ? (
            <Button variant="ochre" size="lg" fullWidth onClick={onAdvance}>
              Начать молитву
            </Button>
          ) : (
            <Button variant="secondary" size="lg" fullWidth onClick={handleReset}>
              <RotateCcwIcon className="h-4 w-4" />
              Повторить тишину
            </Button>
          )}

          {!finished && isStepView && onAdvance && (
            <Button variant="ghost" size="sm" fullWidth onClick={onAdvance}>
              Пропустить
            </Button>
          )}

          {finished && isStepView && onAdvance && (
            <Button variant="ghost" size="sm" fullWidth onClick={handleReset}>
              <RotateCcwIcon className="h-3.5 w-3.5" />
              Повторить тишину
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
