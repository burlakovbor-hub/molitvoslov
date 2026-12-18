import { Button, Card, PauseIcon, PlayIcon, TimerIcon, XIcon } from '../ui';

interface TimerBannerProps {
  totalSeconds: number;
  remainingSeconds: number;
  isPaused: boolean;
  showRemainingTime: boolean;
  hasEnded: boolean;
  noticeDismissed: boolean;
  onTogglePause: () => void;
  onGoToClosingSilence: () => void;
  onDismissNotice: () => void;
}

function formatTime(sec: number): string {
  const safe = Math.max(0, sec);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function TimerBanner({
  totalSeconds,
  remainingSeconds,
  isPaused,
  showRemainingTime,
  hasEnded,
  noticeDismissed,
  onTogglePause,
  onGoToClosingSilence,
  onDismissNotice,
}: TimerBannerProps) {
  const progress =
    totalSeconds > 0
      ? Math.min(100, Math.round(((totalSeconds - remainingSeconds) / totalSeconds) * 100))
      : 100;

  return (
    <div className="space-y-2.5">
      <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <TimerIcon className="h-4 w-4 text-[var(--accent-slate)]" />
            <span>По таймеру (свт. Феофан Затворник)</span>
          </div>

          <div className="flex items-center gap-2">
            {showRemainingTime && (
              <span className="font-mono text-xs font-medium text-[var(--text-primary)] tabular-nums">
                {formatTime(remainingSeconds)}
              </span>
            )}
            {!hasEnded && (
              <button
                type="button"
                onClick={onTogglePause}
                aria-label={isPaused ? 'Возобновить таймер' : 'Пауза таймера'}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:opacity-85 cursor-pointer"
              >
                {isPaused ? (
                  <PlayIcon className="h-3.5 w-3.5" />
                ) : (
                  <PauseIcon className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>
        </div>

        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full rounded-full bg-[var(--accent-slate)] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {hasEnded && !noticeDismissed && (
        <Card tone="ochre" padding="md">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs leading-relaxed text-[var(--text-primary)]">
              Время молитвы подошло к концу — вы можете спокойно дочитать эту
              молитву и перейти к тишине.
            </p>
            <button
              type="button"
              onClick={onDismissNotice}
              aria-label="Скрыть уведомление"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-card)] cursor-pointer"
            >
              <XIcon className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3">
            <Button variant="ochre" size="sm" onClick={onGoToClosingSilence}>
              Перейти к тишине
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
