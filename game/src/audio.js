// BAITLADDER audio: WebAudio marimba-ish sea loop + synced fishing SFX. No assets.
export class SeaAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.notes = 0;
    this.step = 0;
    this.nextNoteAt = 0;
    this.intensity = 0.4;
  }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(this.ctx.destination);
    this.nextNoteAt = this.ctx.currentTime + 0.1;
  }
  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.9;
  }
  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.02);
    this.notes++;
  }
  noise(dur, vol, filterFreq) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain(); gain.gain.value = vol;
    src.connect(filter); filter.connect(gain); gain.connect(this.master);
    src.start(t);
    this.notes++;
  }
  // Pentatonic sea loop; intensity rises during a fight or a live-bait chain.
  update(now) {
    if (!this.ctx || this.muted) return;
    const scale = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];
    const pattern = [0, 2, 4, 3, 5, 4, 2, 1, 0, 2, 4, 6, 5, 4, 3, 2];
    const interval = 0.42 - this.intensity * 0.14;
    while (this.nextNoteAt < this.ctx.currentTime + 0.15) {
      const idx = pattern[this.step % pattern.length];
      const when = Math.max(0, this.nextNoteAt - this.ctx.currentTime);
      const freq = scale[idx] * (this.step % 32 >= 16 ? 1.5 : 1);
      setTimeout(() => this.tone(freq, 0.5, 'sine', 0.05 + this.intensity * 0.04), when * 1000);
      if (this.step % 8 === 0) setTimeout(() => this.tone(130.8, 1.4, 'triangle', 0.05), when * 1000);
      this.step++;
      this.nextNoteAt += interval;
    }
    void now;
  }
  cast() { this.noise(0.35, 0.12, 2400); this.tone(880, 0.3, 'sine', 0.05, 440); }
  splash() { this.noise(0.45, 0.2, 1200); }
  bite() { this.tone(1174, 0.12, 'square', 0.06); setTimeout(() => this.tone(1568, 0.16, 'square', 0.06), 90); }
  reelTick() { this.tone(1568 + Math.random() * 300, 0.05, 'square', 0.025); }
  surge() { this.tone(196, 0.5, 'sawtooth', 0.07, 98); this.noise(0.5, 0.1, 700); }
  snap() { this.noise(0.18, 0.3, 4000); this.tone(220, 0.4, 'sawtooth', 0.1, 55); }
  land() { this.splash(); [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.35, 'triangle', 0.09), i * 90)); }
  coin() { this.tone(1318, 0.1, 'square', 0.05); setTimeout(() => this.tone(1760, 0.22, 'square', 0.05), 70); }
  chainUp(mult) { const base = 392 * (1 + Math.log2(mult) * 0.25); [1, 1.25, 1.5].forEach((r, i) => setTimeout(() => this.tone(base * r, 0.4, 'triangle', 0.1), i * 80)); this.surge(); }
  ui() { this.tone(784, 0.08, 'sine', 0.05); }
  dayEnd() { [392, 523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.6, 'sine', 0.07), i * 140)); }
}
