// Synthesized Web Audio API chimes for crisp, quiet game feedback

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  type: 'correct' | 'wrong' | 'click' | 'streak' | 'finish',
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  const note = (freq: number, start: number, dur: number, vol = 0.08, wave: OscillatorType = 'sine') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + start);
    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(vol, now + start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.02);
  };

  if (type === 'click') {
    note(520, 0, 0.06, 0.04, 'triangle');
  } else if (type === 'correct') {
    note(523.25, 0, 0.14, 0.07, 'sine');
    note(659.25, 0.08, 0.2, 0.07, 'sine');
  } else if (type === 'streak') {
    note(523.25, 0, 0.12, 0.07, 'triangle');
    note(659.25, 0.07, 0.12, 0.07, 'triangle');
    note(783.99, 0.14, 0.24, 0.08, 'sine');
  } else if (type === 'wrong') {
    note(240, 0, 0.16, 0.06, 'sawtooth');
    note(196, 0.1, 0.22, 0.05, 'triangle');
  } else if (type === 'finish') {
    note(392.0, 0, 0.14, 0.06, 'triangle');
    note(523.25, 0.1, 0.14, 0.06, 'triangle');
    note(659.25, 0.2, 0.14, 0.06, 'triangle');
    note(783.99, 0.3, 0.32, 0.08, 'sine');
  }
}
