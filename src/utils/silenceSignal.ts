import { triggerTimerDoneHaptic } from './haptics';

type AudioContextCtor = typeof AudioContext;

let sharedAudioCtx: AudioContext | null = null;
let sharedBellAudio: HTMLAudioElement | null = null;
let sharedBellBlobUrl: string | null = null;
let audioUnlocked = false;

/**
 * Минимальный 1-семпловый тихий WAV для безопасной разблокировки
 * HTML5 <audio> на Android WebView и iOS Safari внутри клика пользователя.
 */
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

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
 * Программно синтезирует 16-битный PCM WAV (22050 Гц, моно, ~1.35 с) —
 * мягкий, тёплый, но ясно слышимый на динамике телефона звук малого колокольчика / била.
 */
function buildGentleBellWavBytes(): Uint8Array {
  const sampleRate = 22050;
  const durationSec = 1.35;
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // RIFF/WAVE заголовок (PCM, 1 канал, 16 бит)
  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataSize, true);

  const twoPi = Math.PI * 2;
  const attackSec = 0.014;

  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    const attack = t < attackSec ? t / attackSec : 1;

    // Основной тон 432 Гц + мягкая октава 864 Гц + тёплый обертон колокольчика 1296 Гц
    const p1 = Math.sin(twoPi * 432 * t) * Math.exp(-2.8 * t) * 0.62;
    const p2 = Math.sin(twoPi * 864 * t) * Math.exp(-4.6 * t) * 0.25;
    const p3 = Math.sin(twoPi * 1296 * t) * Math.exp(-7.2 * t) * 0.13;

    // Мягкий fade-out в последние 60 мс, чтобы не было щелчка
    const tailFade =
      t > durationSec - 0.06
        ? Math.max(0, (durationSec - t) / 0.06)
        : 1;

    const sample = Math.max(-1, Math.min(1, (p1 + p2 + p3) * attack * tailFade * 0.85));
    view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
  }

  return new Uint8Array(buffer);
}

function getBellAudioSrc(): string {
  if (sharedBellBlobUrl) return sharedBellBlobUrl;
  const wavBytes = buildGentleBellWavBytes();

  if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
    try {
      const arrayBuffer = wavBytes.buffer.slice(
        wavBytes.byteOffset,
        wavBytes.byteOffset + wavBytes.byteLength,
      ) as ArrayBuffer;
      const blob = new Blob([arrayBuffer], { type: 'audio/wav' });
      sharedBellBlobUrl = URL.createObjectURL(blob);
      return sharedBellBlobUrl;
    } catch {
      // Переходим на data URI
    }
  }

  let binary = '';
  for (let i = 0; i < wavBytes.length; i += 1) {
    binary += String.fromCharCode(wavBytes[i]);
  }
  sharedBellBlobUrl = `data:audio/wav;base64,${btoa(binary)}`;
  return sharedBellBlobUrl;
}

function getBellAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;

  if (!sharedBellAudio) {
    try {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.setAttribute('playsinline', 'true');
      audio.src = getBellAudioSrc();
      sharedBellAudio = audio;
    } catch {
      return null;
    }
  }
  return sharedBellAudio;
}

/**
 * Разблокирует воспроизведение звука внутри синхронного клика пользователя
 * («Начать тишину», «Начать таймер», иконка динамика) — необходимо для Android WebView и iOS Safari.
 */
export function unlockSilenceAudio(): void {
  if (typeof window === 'undefined') return;

  // 1. Разблокируем Web Audio API
  const ctx = getAudioContext();
  if (ctx) {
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

  // 2. Прогреваем и разблокируем HTML5 <audio> тихим фреймом (без слышимого щелчка)
  if (!audioUnlocked && typeof Audio !== 'undefined') {
    try {
      const primer = new Audio(SILENT_WAV_DATA_URI);
      primer.volume = 0.01;
      const playPromise = primer.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            primer.pause();
            audioUnlocked = true;
          })
          .catch(() => {});
      }
    } catch {
      // ignore
    }
  }

  // Предзагружаем основной элемент колокольчика
  const bell = getBellAudioElement();
  if (bell) {
    try {
      bell.load();
    } catch {
      // ignore
    }
  }
}

async function playWebAudioBellFallback(): Promise<void> {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const now = ctx.currentTime + 0.01;
    const duration = 1.35;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.45, now + 0.015);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    masterGain.connect(ctx.destination);

    const partials: Array<{ freq: number; gain: number; decay: number }> = [
      { freq: 432, gain: 0.65, decay: duration },
      { freq: 864, gain: 0.24, decay: duration * 0.72 },
      { freq: 1296, gain: 0.14, decay: duration * 0.48 },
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

/**
 * Мягкий, тёплый и ясно слышимый звон окончания тишины (HTML5 WAV + fallback Web Audio).
 */
export async function playGentleSilenceBell(): Promise<void> {
  const bell = getBellAudioElement();
  if (bell) {
    try {
      bell.pause();
      bell.currentTime = 0;
      bell.volume = 0.85;
      await bell.play();
      return;
    } catch {
      // Переходим на резервный Web Audio API
    }
  }

  await playWebAudioBellFallback();
}

export interface SilenceEndSignalOptions {
  soundEnabled?: boolean;
  mutedByDnd?: boolean;
}

/**
 * Единый сигнал окончания тишины или таймера:
 * микро-вибрация (Android / поддерживаемые устройства) +
 * мягкий звон через медиа-поток (Android WebView, iPhone Safari, веб).
 */
export async function triggerSilenceEndSignal(
  options: SilenceEndSignalOptions = {},
): Promise<void> {
  const { soundEnabled = true, mutedByDnd = false } = options;

  void triggerTimerDoneHaptic();

  if (soundEnabled && !mutedByDnd) {
    await playGentleSilenceBell();
  }
}
