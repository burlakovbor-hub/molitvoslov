import { useEffect, useRef, useState } from 'react';
import { BIBLICAL_PRAYERS } from '../data/biblicalPrayers';
import { DAILY_PRAYERS } from '../data/dailyPrayers';
import { PSALMS_BY_ID } from '../data/psalms';
import { useAppStore } from '../store';
import { useBackButtonHandler } from '../services/nativeBridge';
import {
  playGentleSilenceBell,
  triggerSilenceEndSignal,
  unlockSilenceAudio,
} from '../utils/silenceSignal';
import {
  Badge,
  Button,
  Card,
  HeartIcon,
  HomeIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  RubricLabel,
  TimerIcon,
  VolumeIcon,
  VolumeOffIcon,
} from '../components/ui';
import { BreathTextRenderer } from '../components/prayer/BreathTextRenderer';
import { HistoricalContextBox } from '../components/prayer/HistoricalContextBox';
import { PrayerDndButton } from '../components/prayer/PrayerDndButton';

interface TimerPrayerPageProps {
  onBack: () => void;
}

const TIMER_PRESETS = [5, 10, 15, 20];

type TimerAnchorId = 'jesus_prayer' | 'psalm_22' | 'psalm_50' | 'our_father' | 'optina';

const TIMER_ANCHORS: { id: TimerAnchorId; label: string }[] = [
  { id: 'jesus_prayer', label: 'Молитва Иисусова' },
  { id: 'psalm_22', label: 'Псалом 22' },
  { id: 'psalm_50', label: 'Псалом 50' },
  { id: 'our_father', label: 'Отче наш' },
  { id: 'optina', label: 'Оптинских старцев' },
];

function formatTimer(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function TimerPrayerPage({ onBack }: TimerPrayerPageProps) {
  const { state, dispatch } = useAppStore();
  const {
    timerConfig,
    silenceBellEnabled,
    showBreathFormatting,
    showPastoralRemarks,
  } = state.preferences;

  const initialMinutes = TIMER_PRESETS.includes(timerConfig.targetMinutes)
    ? timerConfig.targetMinutes
    : 10;

  const [targetMinutes, setTargetMinutes] = useState<number>(initialMinutes);
  const [remainingSec, setRemainingSec] = useState<number>(initialMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [hasEnded, setHasEnded] = useState<boolean>(false);
  const [activeAnchor, setActiveAnchor] = useState<TimerAnchorId>('jesus_prayer');
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);
  const hasVibratedRef = useRef(false);

  const requestExit = () => {
    if (isRunning) {
      setShowExitConfirm(true);
    } else {
      onBack();
    }
  };

  useBackButtonHandler(true, () => {
    if (showExitConfirm) {
      setShowExitConfirm(false);
    } else {
      requestExit();
    }
  });

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (!isRunning || remainingSec <= 0) return;

    const interval = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setHasEnded(true);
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

    return () => window.clearInterval(interval);
  }, [isRunning, remainingSec, silenceBellEnabled]);

  const handleSelectMinutes = (minutes: number) => {
    hasVibratedRef.current = false;
    setIsRunning(false);
    setHasEnded(false);
    setTargetMinutes(minutes);
    setRemainingSec(minutes * 60);
    dispatch({ type: 'UPDATE_TIMER_CONFIG', patch: { targetMinutes: minutes } });
  };

  const handleToggleRun = () => {
    if (hasEnded) {
      unlockSilenceAudio();
      hasVibratedRef.current = false;
      setHasEnded(false);
      setRemainingSec(targetMinutes * 60);
      setIsRunning(true);
      return;
    }
    if (!isRunning) {
      unlockSilenceAudio();
    }
    hasVibratedRef.current = false;
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    hasVibratedRef.current = false;
    setIsRunning(false);
    setHasEnded(false);
    setRemainingSec(targetMinutes * 60);
  };

  const totalSec = targetMinutes * 60;
  const progressPct =
    totalSec > 0 ? Math.min(100, Math.round(((totalSec - remainingSec) / totalSec) * 100)) : 0;

  const renderAnchorContent = () => {
    if (activeAnchor === 'jesus_prayer') {
      const prayer = DAILY_PRAYERS['prayer-lord-have-mercy'];
      const isFav = prayer ? state.favoritePrayerIds.includes(prayer.id) : false;
      return (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                Молитва Иисусова
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Неспешное повторение в ритме спокойного дыхания
              </p>
            </div>
            {prayer && (
              <button
                type="button"
                onClick={() =>
                  dispatch({ type: 'TOGGLE_FAVORITE_PRAYER', prayerId: prayer.id })
                }
                aria-label={isFav ? 'Убрать из избранного' : 'В избранное'}
                className={[
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                  isFav
                    ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
                    : 'border-[var(--border-soft)] text-[var(--text-muted)]',
                ].join(' ')}
              >
                <HeartIcon className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
              </button>
            )}
          </div>
          <p className="prayer-text font-serif text-[var(--text-primary)]">
            Господи Иисусе Христе, Сыне Божий, помилуй меня, грешного.
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Не считайте поклоны и повторения. Произносите каждое слово тихо, как
            будто говорите его в первый раз, и останавливайтесь в паузе между
            словами.
          </p>
        </div>
      );
    }

    if (activeAnchor === 'psalm_22' || activeAnchor === 'psalm_50') {
      const psalm =
        PSALMS_BY_ID[activeAnchor === 'psalm_22' ? 'psalm-22' : 'psalm-50'];
      if (!psalm) return null;
      const isFav = state.favoritePsalmIds.includes(psalm.id);
      return (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <RubricLabel>Псалом {psalm.numberLxx}</RubricLabel>
              <h2 className="mt-1 font-serif text-lg font-semibold text-[var(--text-primary)]">
                {psalm.title.ru}
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                dispatch({ type: 'TOGGLE_FAVORITE_PSALM', psalmId: psalm.id })
              }
              aria-label={isFav ? 'Убрать из избранного' : 'В избранное'}
              className={[
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                isFav
                  ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
                  : 'border-[var(--border-soft)] text-[var(--text-muted)]',
              ].join(' ')}
            >
              <HeartIcon className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
            </button>
          </div>
          <BreathTextRenderer
            stanzas={psalm.stanzas}
            showBreathFormatting={showBreathFormatting}
            showPastoralRemarks={showPastoralRemarks}
            dropCap
          />
          {(psalm.athanasiusNote || psalm.historicalContext) && (
            <HistoricalContextBox
              label="О чём этот псалом · контекст"
              summary={psalm.athanasiusNote}
              text={psalm.historicalContext}
              defaultOpen={false}
            />
          )}
        </div>
      );
    }

    const prayer =
      activeAnchor === 'our_father'
        ? DAILY_PRAYERS['prayer-our-father']
        : DAILY_PRAYERS['prayer-optina'] ?? BIBLICAL_PRAYERS['bib-simeon'];
    if (!prayer) return null;
    const isFav = state.favoritePrayerIds.includes(prayer.id);

    return (
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
              {prayer.title.ru}
            </h2>
            {prayer.author && (
              <p className="text-xs text-[var(--text-muted)]">{prayer.author}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() =>
              dispatch({ type: 'TOGGLE_FAVORITE_PRAYER', prayerId: prayer.id })
            }
            aria-label={isFav ? 'Убрать из избранного' : 'В избранное'}
            className={[
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
              isFav
                ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
                : 'border-[var(--border-soft)] text-[var(--text-muted)]',
            ].join(' ')}
          >
            <HeartIcon className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
          </button>
        </div>
        <BreathTextRenderer
          stanzas={prayer.stanzas}
          showBreathFormatting={showBreathFormatting}
          showPastoralRemarks={showPastoralRemarks}
        />
      </div>
    );
  };

  return (
    <div className="papyrus-surface mx-auto flex min-h-dvh w-full max-w-lg flex-col sm:border-x sm:border-[var(--border-soft)]">
      <header className="sticky top-0 z-30 pt-safe border-b border-[var(--border-soft)] bg-[var(--bg-canvas)]/94 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={requestExit}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-card)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            <HomeIcon className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
            <span>Меню</span>
          </button>

          <div className="flex items-center gap-2">
            <Badge tone="slate">
              <TimerIcon className="h-3 w-3" />
              По таймеру
            </Badge>
            <PrayerDndButton />
          </div>
        </div>
      </header>

      <main className="flex-1 space-y-5 px-4 pb-[calc(4rem+env(safe-area-inset-bottom))] pt-4">
        <Card tone={hasEnded ? 'ochre' : 'default'} padding="lg">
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
                  ? 'Выключить мягкий звон в конце таймера'
                  : 'Включить мягкий звон в конце таймера'
              }
              className={[
                'absolute right-0 top-0 flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer',
                silenceBellEnabled
                  ? 'border-[var(--accent-ochre)]/50 bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]'
                  : 'border-[var(--border-soft)] bg-[var(--bg-subtle)] text-[var(--text-muted)]',
              ].join(' ')}
            >
              {silenceBellEnabled ? (
                <VolumeIcon className="h-4 w-4" />
              ) : (
                <VolumeOffIcon className="h-4 w-4" />
              )}
            </button>

            <div className="space-y-1 px-8">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent-slate)]">
                Метод свт. Феофана Затворника
              </p>
              <h1 className="font-serif text-xl font-semibold text-[var(--text-primary)]">
                Молитва по времени, а не по объёму
              </h1>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Читайте медленно и останавливайтесь там, где откликается сердце. По
                окончании прозвучит мягкий сигнал.
              </p>
            </div>

            <div className="relative flex h-40 w-40 items-center justify-center">
              <div
                className={[
                  'absolute inset-0 rounded-full border-2 border-[var(--accent-slate)]/45 bg-[var(--accent-slate-soft)]/55 transition-colors',
                  isRunning ? 'animate-breathe-ring' : '',
                  hasEnded ? 'border-[var(--accent-ochre)] animate-silence-done-pulse' : '',
                ].join(' ')}
              />
              <div className="relative z-10 flex flex-col items-center">
                <span className="font-serif text-3xl font-semibold text-[var(--text-primary)] tabular-nums">
                  {hasEnded
                    ? 'Аминь'
                    : timerConfig.showRemainingTime
                      ? formatTimer(remainingSec)
                      : isRunning
                        ? '···'
                        : `${targetMinutes}:00`}
                </span>
                <span className="mt-1 text-[11px] text-[var(--text-muted)]">
                  {hasEnded
                    ? 'время подошло к концу'
                    : isRunning
                      ? 'идёт молитва'
                      : 'готов к старту'}
                </span>
              </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent-slate)] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div
              role="group"
              aria-label="Длительность таймера"
              className="flex flex-wrap items-center justify-center gap-1.5"
            >
              {TIMER_PRESETS.map((minutes) => {
                const active = targetMinutes === minutes;
                return (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() => handleSelectMinutes(minutes)}
                    className={[
                      'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                      active
                        ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre)] text-white'
                        : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
                    ].join(' ')}
                  >
                    {minutes} мин
                  </button>
                );
              })}
            </div>

            <div className="flex w-full items-center gap-2.5">
              <Button
                variant={isRunning ? 'secondary' : 'ochre'}
                size="lg"
                fullWidth
                onClick={handleToggleRun}
              >
                {isRunning ? (
                  <>
                    <PauseIcon className="h-4 w-4" />
                    Пауза
                  </>
                ) : hasEnded ? (
                  <>
                    <RotateCcwIcon className="h-4 w-4" />
                    Начать снова
                  </>
                ) : (
                  <>
                    <PlayIcon className="h-4 w-4" />
                    Начать таймер
                  </>
                )}
              </Button>

              {(isRunning || remainingSec < totalSec) && !hasEnded && (
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={handleReset}
                  aria-label="Сбросить таймер"
                >
                  <RotateCcwIcon className="h-4 w-4" />
                </Button>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={timerConfig.showRemainingTime}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_TIMER_CONFIG',
                    patch: { showRemainingTime: e.target.checked },
                  })
                }
                className="h-3.5 w-3.5 accent-[var(--accent-ochre)]"
              />
              <span>Показывать обратный отсчёт</span>
            </label>

            {hasEnded && (
              <p className="rounded-xl bg-[var(--bg-card)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
                Время молитвы вышло. Спокойно дочитайте текущую строку, побудьте
                несколько секунд в тишине и возвращайтесь в день с миром.
              </p>
            )}
          </div>
        </Card>

        <section className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
            Тихие ориентиры для молитвы
          </p>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {TIMER_ANCHORS.map((anchor) => {
              const active = activeAnchor === anchor.id;
              return (
                <button
                  key={anchor.id}
                  type="button"
                  onClick={() => setActiveAnchor(anchor.id)}
                  className={[
                    'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--text-primary)]'
                      : 'border-[var(--border-soft)] bg-[var(--bg-card)] text-[var(--text-secondary)]',
                  ].join(' ')}
                >
                  {anchor.label}
                </button>
              );
            })}
          </div>

          <Card tone="default" padding="lg">
            {renderAnchorContent()}
          </Card>
        </section>
      </main>

      {showExitConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="timer-exit-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-5 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-xs rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-5 shadow-xl space-y-4">
            <div className="space-y-1.5 text-center">
              <h2
                id="timer-exit-dialog-title"
                className="font-serif text-lg font-semibold text-[var(--text-primary)]"
              >
                Выйти на главный экран?
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Таймер сейчас идёт — при выходе он остановится.
              </p>
            </div>
            <div className="flex gap-2.5">
              <Button
                variant="secondary"
                size="md"
                fullWidth
                onClick={() => setShowExitConfirm(false)}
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
