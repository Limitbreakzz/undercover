const MUTE_KEY = 'undercover_sound_muted';
let ctx = null;
let muted = false;

try {
  muted = localStorage.getItem(MUTE_KEY) === '1';
} catch {
  // ignore
}

function getContext() {
  if (muted || typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playTone(freq, durationMs, type = 'sine', volume = 0.08, delayMs = 0) {
  const audio = getContext();
  if (!audio) return;
  const start = audio.currentTime + delayMs / 1000;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(start);
  osc.stop(start + durationMs / 1000 + 0.02);
}

export function isSoundMuted() {
  return muted;
}

export function setSoundMuted(next) {
  muted = Boolean(next);
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // ignore
  }
}

export const sound = {
  click() {
    playTone(540, 40, 'triangle', 0.035);
  },
  cardFlip() {
    playTone(340, 90, 'sine', 0.07);
    playTone(520, 120, 'triangle', 0.06, 65);
  },
  clueSubmit() {
    playTone(460, 80, 'sine', 0.07);
    playTone(620, 110, 'sine', 0.07, 65);
  },
  voteCast() {
    playTone(400, 90, 'triangle', 0.07);
    playTone(560, 120, 'triangle', 0.07, 70);
  },
  eliminate() {
    playTone(360, 140, 'sawtooth', 0.055);
    playTone(250, 220, 'sawtooth', 0.055, 110);
  },
  victory() {
    playTone(523, 120, 'triangle', 0.08, 0);
    playTone(659, 120, 'triangle', 0.08, 100);
    playTone(784, 220, 'triangle', 0.09, 200);
    playTone(1046, 320, 'sine', 0.08, 320);
  },
};
