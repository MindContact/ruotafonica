// Small DSP pieces the device is built from. Pure computation.

export const TWO_PI = Math.PI * 2;

export function mtof(note) {
  return 440 * Math.pow(2, (note - 69) / 12);
}

// Zero-delay-feedback state-variable filter (Simper's form).
export class Svf {
  constructor() {
    this.ic1 = 0;
    this.ic2 = 0;
    this.set(1000, 0.5, 48000);
  }

  // cutoff Hz, resonance 0..1 (self-oscillation near 1).
  set(cutoff, resonance, sampleRate) {
    const fc = Math.max(20, Math.min(cutoff, sampleRate * 0.45));
    const g = Math.tan((Math.PI * fc) / sampleRate);
    const k = 2 - 2 * Math.min(0.98, resonance);
    this.a1 = 1 / (1 + g * (g + k));
    this.a2 = g * this.a1;
    this.a3 = g * this.a2;
    this.k = k;
  }

  // Returns the low-pass output; band-pass in this.bp after the call.
  process(x) {
    const v3 = x - this.ic2;
    const v1 = this.a1 * this.ic1 + this.a2 * v3;
    const v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
    this.ic1 = 2 * v1 - this.ic1;
    this.ic2 = 2 * v2 - this.ic2;
    this.bp = v1;
    return v2;
  }

  reset() {
    this.ic1 = 0;
    this.ic2 = 0;
  }
}

// Deterministic white noise in [-1, 1).
export class Noise {
  constructor(seed = 22222) {
    this.s = seed >>> 0 || 1;
  }

  next() {
    this.s ^= this.s << 13;
    this.s ^= this.s >>> 17;
    this.s ^= this.s << 5;
    this.s >>>= 0;
    return this.s / 2147483648 - 1;
  }
}

// Hxy chord intervals from a command parameter: [0, x, y] without zeros
// repeated.
export function chordIntervals(param) {
  const out = [0];
  if (param >> 4) out.push(param >> 4);
  if (param & 15) out.push(param & 15);
  return out;
}
