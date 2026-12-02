// Synthesized sound effects via WebAudio: no audio files, nothing fetched.
// The context is created lazily on the first user gesture so browsers that
// block autoplay never complain.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.22;
    return this.muted;
  }

  tone({ frequency, endFrequency = null, duration = 0.12, type = 'sine', volume = 1, delay = 0 }) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime + delay;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (endFrequency !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noise({ duration = 0.25, volume = 0.8, lowpass = 1200 }) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const length = Math.max(1, Math.floor(this.context.sampleRate * duration));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(now);
  }

  shoot() { this.tone({ frequency: 880, endFrequency: 320, duration: 0.07, type: 'square', volume: 0.25 }); }
  hit() { this.noise({ duration: 0.12, volume: 0.35, lowpass: 2400 }); }
  explode() {
    this.noise({ duration: 0.35, volume: 0.8, lowpass: 900 });
    this.tone({ frequency: 160, endFrequency: 40, duration: 0.3, type: 'sawtooth', volume: 0.5 });
  }
  pollen() { this.tone({ frequency: 1320, endFrequency: 1760, duration: 0.09, type: 'sine', volume: 0.4 }); }
  heart() {
    this.tone({ frequency: 523, duration: 0.12, type: 'sine', volume: 0.5 });
    this.tone({ frequency: 784, duration: 0.16, type: 'sine', volume: 0.5, delay: 0.1 });
  }
  overdrive() {
    this.tone({ frequency: 440, endFrequency: 1320, duration: 0.25, type: 'sawtooth', volume: 0.35 });
  }
  hurt() {
    this.tone({ frequency: 220, endFrequency: 55, duration: 0.35, type: 'sawtooth', volume: 0.7 });
    this.noise({ duration: 0.2, volume: 0.5, lowpass: 700 });
  }
  waveHorn() {
    this.tone({ frequency: 392, duration: 0.18, type: 'triangle', volume: 0.5 });
    this.tone({ frequency: 587, duration: 0.24, type: 'triangle', volume: 0.5, delay: 0.14 });
  }
  gameOver() {
    this.tone({ frequency: 392, endFrequency: 370, duration: 0.3, type: 'triangle', volume: 0.5 });
    this.tone({ frequency: 311, endFrequency: 294, duration: 0.3, type: 'triangle', volume: 0.5, delay: 0.28 });
    this.tone({ frequency: 233, endFrequency: 110, duration: 0.7, type: 'triangle', volume: 0.5, delay: 0.56 });
  }
}
