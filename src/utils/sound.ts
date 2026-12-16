export type SoundKind =
  | 'tap'
  | 'win'
  | 'hit'
  | 'unlock'
  | 'merge'
  | 'complete'
  | 'mismatch';

type AudioContextConstructor = typeof AudioContext;

let sharedAudioCtx: AudioContext | null = null;
const MAX_RECENT_CUES = 25;
const recentSoundCues: SoundKind[] = [];

export function getRecentSoundCues(): SoundKind[] {
  return [...recentSoundCues];
}

export function clearRecentSoundCues(): void {
  recentSoundCues.length = 0;
}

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

  recentSoundCues.push(kind);
  if (recentSoundCues.length > MAX_RECENT_CUES) {
    recentSoundCues.splice(0, recentSoundCues.length - MAX_RECENT_CUES);
  }

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    switch (kind) {
      case 'tap':
        // Crisp tactile click (540Hz -> 680Hz, 55ms)
        playTone(ctx, 540, 680, 0, 0.055, 'sine', 0.05);
        break;
      case 'merge':
        // Warm rising two-tone shimmer (440Hz + 659Hz gentle harmonic swell, 180ms)
        playTone(ctx, 440, 523.25, 0, 0.16, 'sine', 0.055);
        playTone(ctx, 659.25, 783.99, 0.02, 0.18, 'triangle', 0.045);
        break;
      case 'hit':
      case 'mismatch':
        // Soft low wooden thud (190Hz -> 92Hz + detuned harmonic)
        playTone(ctx, 190, 92, 0, 0.13, 'triangle', 0.07);
        playTone(ctx, 142, 74, 0, 0.11, 'sine', 0.045);
        break;
      case 'unlock':
        // Bright two-note chime (D5 -> A5)
        playTone(ctx, 587.33, 587.33, 0, 0.1, 'sine', 0.06);
        playTone(ctx, 880, 880, 0.09, 0.18, 'sine', 0.07);
        break;
      case 'win':
        // Rich major-9th arpeggio (C5 -> E5 -> G5 -> B5 -> D6)
        playTone(ctx, 523.25, 523.25, 0, 0.11, 'triangle', 0.055);
        playTone(ctx, 659.25, 659.25, 0.08, 0.11, 'triangle', 0.055);
        playTone(ctx, 783.99, 783.99, 0.16, 0.12, 'triangle', 0.055);
        playTone(ctx, 987.77, 987.77, 0.24, 0.14, 'sine', 0.06);
        playTone(ctx, 1174.66, 1174.66, 0.32, 0.24, 'sine', 0.065);
        break;
      case 'complete':
        // Celebratory 4-note museum fanfare (C5 -> E5 -> G5 -> C6 with warm octave sustain)
        playTone(ctx, 523.25, 523.25, 0, 0.13, 'triangle', 0.06);
        playTone(ctx, 659.25, 659.25, 0.11, 0.13, 'triangle', 0.06);
        playTone(ctx, 783.99, 783.99, 0.22, 0.15, 'triangle', 0.065);
        playTone(ctx, 1046.5, 1046.5, 0.34, 0.38, 'sine', 0.075);
        playTone(ctx, 523.25, 523.25, 0.34, 0.38, 'sine', 0.045);
        break;
    }
  } catch {
    // Safely ignore Web Audio errors in headless or restricted environments
  }
}
