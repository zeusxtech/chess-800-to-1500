// Zero-dependency Web Audio synthesizer + safe Vibration API haptics

let soundEnabled = true;
let hapticsEnabled = true;
let audioCtx: AudioContext | null = null;

export function setAudioConfig(cfg: { soundEnabled?: boolean; hapticsEnabled?: boolean }): void {
  if (typeof cfg.soundEnabled === 'boolean') soundEnabled = cfg.soundEnabled;
  if (typeof cfg.hapticsEnabled === 'boolean') hapticsEnabled = cfg.hapticsEnabled;
}

function getCtx(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    try {
      audioCtx = new AudioContextCtor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  gainPeak: number,
  type: OscillatorType = 'triangle',
  endFreq?: number,
  delaySec = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + durationSec + 0.01);
  } catch {
    // Ignore autoplay or audio hardware failures
  }
}

function playNoiseBurst(durationSec: number, gainPeak: number, filterFreq: number, delaySec = 0): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime + delaySec;
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    filter.Q.setValueAtTime(1.4, t0);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
  } catch {
    // Ignore audio error
  }
}

export function triggerHaptic(pattern: 'light' | 'medium' | 'heavy' | 'success' | 'error' = 'light'): void {
  if (!hapticsEnabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    switch (pattern) {
      case 'light':
        navigator.vibrate(10);
        break;
      case 'medium':
        navigator.vibrate(22);
        break;
      case 'heavy':
        navigator.vibrate(40);
        break;
      case 'success':
        navigator.vibrate([14, 40, 22]);
        break;
      case 'error':
        navigator.vibrate([35, 30, 35]);
        break;
    }
  } catch {
    // Ignore unsupported vibration
  }
}

export function playMoveSound(): void {
  // Subtle wooden piece tap
  playNoiseBurst(0.045, 0.14, 920);
  playTone(230, 0.055, 0.11, 'triangle', 125);
  triggerHaptic('light');
}

export function playCaptureSound(): void {
  // Crisp weighted wooden thwack
  playNoiseBurst(0.075, 0.24, 1300);
  playTone(195, 0.09, 0.18, 'triangle', 92);
  playTone(540, 0.035, 0.06, 'sine', 240);
  triggerHaptic('medium');
}

export function playCheckSound(): void {
  playMoveSound();
  playTone(620, 0.12, 0.11, 'sine', 520, 0.02);
  playTone(880, 0.1, 0.07, 'triangle', 740, 0.06);
  triggerHaptic('medium');
}

export function playCastleSound(): void {
  playNoiseBurst(0.04, 0.12, 860, 0);
  playTone(215, 0.05, 0.1, 'triangle', 120, 0);
  playNoiseBurst(0.045, 0.14, 1020, 0.095);
  playTone(260, 0.06, 0.11, 'triangle', 140, 0.095);
  triggerHaptic('light');
}

export function playSuccessSound(): void {
  playTone(523.25, 0.14, 0.1, 'triangle', 523.25, 0); // C5
  playTone(659.25, 0.14, 0.1, 'triangle', 659.25, 0.08); // E5
  playTone(783.99, 0.24, 0.12, 'triangle', 783.99, 0.16); // G5
  triggerHaptic('success');
}

export function playErrorSound(): void {
  playTone(220, 0.14, 0.12, 'sawtooth', 175, 0);
  playTone(165, 0.18, 0.1, 'triangle', 135, 0.08);
  triggerHaptic('error');
}

export function playBlunderSound(): void {
  playTone(280, 0.12, 0.13, 'sawtooth', 160, 0);
  playTone(185, 0.28, 0.13, 'sawtooth', 110, 0.09);
  triggerHaptic('heavy');
}

export function playTickSound(): void {
  playTone(1150, 0.025, 0.04, 'sine', 900, 0);
}
