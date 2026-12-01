// Synthesised sound effects for Sunnypatch Garden.
// Everything is built with WebAudio oscillators and filtered noise:
// no audio files, no network, nothing to download.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  resume() {
    this.ensure();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 0.5, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol = 0.4, freq = 1200, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  plant() { this.tone(420, 0.12, 'triangle', 0.5, 0, 640); this.noise(0.08, 0.15, 900); }
  water() { this.noise(0.35, 0.35, 2400); this.noise(0.3, 0.2, 1400, 0.08); }
  harvest() { this.tone(523, 0.1, 'triangle', 0.45); this.tone(659, 0.1, 'triangle', 0.45, 0.07); this.tone(784, 0.16, 'triangle', 0.5, 0.14); }
  coin() { this.tone(988, 0.09, 'sine', 0.4); this.tone(1319, 0.14, 'sine', 0.35, 0.06); }
  buy() { this.tone(660, 0.08, 'square', 0.2); this.tone(880, 0.1, 'square', 0.18, 0.06); }
  error() { this.tone(160, 0.18, 'sawtooth', 0.25, 0, 110); }
  weed() { this.noise(0.12, 0.3, 500); this.tone(300, 0.1, 'triangle', 0.3, 0, 180); }
  day() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.35, i * 0.09)); }
  quest() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.12, 'sine', 0.4, i * 0.08)); }
  rain() { this.noise(0.6, 0.12, 3000); }
}
