import { triggerTimerDoneHaptic } from './haptics';

type AudioContextCtor = typeof AudioContext;

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor: AudioContextCtor | undefined =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: AudioContextCtor })
      .webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    try {
      sharedAudioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  return sharedAudioCtx;
}

/**
 * Разблокирует Web Audio API внутри синхронного клика пользователя
 * («Начать тишину» / «Начать таймер»), что обязательно для iOS Safari.
 */
export function unlockSilenceAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Тихо игнорируем ограничения автовоспроизведения
  }
}

/**
 * Деликатный, нерезкий синтезированный обертон малого колокольчика / деревянного била
 * длительностью ~1.25 с без внешних аудиофайлов.
 */
export function playGentleSilenceBell(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const duration = 1.28;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.16, now + 0.02);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    masterGain.connect(ctx.destination);

    // Тёплая основа (432 Гц) + мягкая октава и деликатный обертон била/колокола
    const partials: Array<{ freq: number; gain: number; decay: number }> = [
      { freq: 432, gain: 0.65, decay: duration },
      { freq: 864, gain: 0.22, decay: duration * 0.72 },
      { freq: 1192, gain: 0.13, decay: duration * 0.48 },
    ];

    partials.forEach(({ freq, gain, decay }) => {
      const osc = ctx.createOscillator();
      const partialGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      partialGain.gain.setValueAtTime(gain, now);
      partialGain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(partialGain);
      partialGain.connect(masterGain);

      osc.start(now);
      osc.stop(now + decay + 0.04);
    });
  } catch {
    // Тихо игнорируем сбои Web Audio
  }
}

export interface SilenceEndSignalOptions {
  soundEnabled?: boolean;
  mutedByDnd?: boolean;
}

/**
 * Единый сигнал окончания тишины или таймера:
 * микро-вибрация (Android / поддерживаемые устройства) +
 * опциональный мягкий звон (iPhone Safari, веб и Android).
 */
export async function triggerSilenceEndSignal(
  options: SilenceEndSignalOptions = {},
): Promise<void> {
  const { soundEnabled = true, mutedByDnd = false } = options;

  void triggerTimerDoneHaptic();

  if (soundEnabled && !mutedByDnd) {
    playGentleSilenceBell();
  }
}
