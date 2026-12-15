export type SoundKind = 'tap' | 'win' | 'hit' | 'unlock';

type AudioContextConstructor = typeof AudioContext;

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  const win = window as Window & { webkitAudioContext?: AudioContextConstructor };
  const Ctx = window.AudioContext ?? win.webkitAudioContext;
  if (!Ctx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }

  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Ignore autoplay policy restrictions before user gesture
    });
  }

  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  startOffsetSec: number,
  durationSec: number,
  type: OscillatorType,
  peakGain: number
): void {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + durationSec);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

/**
 * Play a gentle synthesized Web Audio sound effect.
 * Safely no-ops when muted or when Web Audio is unavailable (e.g. SSR/jsdom).
 */
export function playSound(kind: SoundKind, muted: boolean): void {
  if (muted) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    switch (kind) {
      case 'tap':
        playTone(ctx, 520, 640, 0, 0.06, 'sine', 0.05);
        break;
      case 'hit':
        playTone(ctx, 190, 95, 0, 0.12, 'triangle', 0.07);
        break;
      case 'unlock':
        playTone(ctx, 587.33, 587.33, 0, 0.1, 'sine', 0.06);
        playTone(ctx, 880, 987.77, 0.09, 0.18, 'sine', 0.07);
        break;
      case 'win':
        playTone(ctx, 523.25, 523.25, 0, 0.11, 'triangle', 0.06);
        playTone(ctx, 659.25, 659.25, 0.09, 0.11, 'triangle', 0.06);
        playTone(ctx, 783.99, 783.99, 0.18, 0.12, 'triangle', 0.06);
        playTone(ctx, 1046.5, 1046.5, 0.27, 0.24, 'sine', 0.07);
        break;
    }
  } catch {
    // Safely ignore Web Audio errors in headless or restricted environments
  }
}
