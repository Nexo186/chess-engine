export type SoundName = 'move' | 'capture' | 'check' | 'end';

interface Tone {
  freq: number;
  duration: number;
  type: OscillatorType;
  gain: number;
  delay?: number;
}

const TONES: Record<SoundName, Tone[]> = {
  move: [{ freq: 440, duration: 0.06, type: 'triangle', gain: 0.045 }],
  capture: [
    { freq: 260, duration: 0.08, type: 'square', gain: 0.025 },
    { freq: 180, duration: 0.1, type: 'triangle', gain: 0.04, delay: 0.02 },
  ],
  check: [
    { freq: 640, duration: 0.08, type: 'triangle', gain: 0.045 },
    { freq: 860, duration: 0.12, type: 'triangle', gain: 0.03, delay: 0.08 },
  ],
  end: [
    { freq: 520, duration: 0.16, type: 'triangle', gain: 0.05 },
    { freq: 392, duration: 0.18, type: 'triangle', gain: 0.045, delay: 0.12 },
    { freq: 262, duration: 0.3, type: 'triangle', gain: 0.04, delay: 0.24 },
  ],
};

let context: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!context) {
    // Never create an AudioContext before a user gesture: browsers block it.
    const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
      .userActivation;
    if (!activation?.hasBeenActive) return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** Plays a short synthesized sound effect. Silently does nothing if audio is unavailable. */
export function playSound(name: SoundName): void {
  const ctx = audioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  for (const tone of TONES[name]) {
    const start = now + (tone.delay ?? 0);
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = tone.type;
    oscillator.frequency.value = tone.freq;
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(tone.gain, start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + tone.duration);
    oscillator.connect(envelope);
    envelope.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + tone.duration + 0.02);
  }
}
