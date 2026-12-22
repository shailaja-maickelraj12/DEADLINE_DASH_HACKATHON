/**
 * Lightweight procedural Web Audio API sound engine.
 * Works offline with zero external audio asset dependencies.
 */
class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastStepAt = 0;
    this.musicVolume = 0.38;
    this.musicDuckFactor = 1.0;
    this.bgMusic = null;
    this.musicStarted = false;
  }

  initMusic(src = '/audio/bg-music.m4a') {
    if (this.bgMusic || typeof Audio === 'undefined') return;
    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = this.muted ? 0 : this.getEffectiveMusicVolume();
    this.bgMusic = audio;
  }

  getEffectiveMusicVolume() {
    return Math.max(0, Math.min(1, this.musicVolume * this.musicDuckFactor));
  }

  setMusicVolume(vol) {
    const n = Number(vol);
    if (!Number.isFinite(n)) return;
    this.musicVolume = Math.max(0, Math.min(1, n));
    if (this.bgMusic) {
      this.bgMusic.volume = this.muted ? 0 : this.getEffectiveMusicVolume();
    }
  }

  setMusicDuck(ducked) {
    this.musicDuckFactor = ducked ? 0.42 : 1.0;
    if (this.bgMusic && !this.muted) {
      this.bgMusic.volume = this.getEffectiveMusicVolume();
    }
  }

  startMusic() {
    this.initMusic();
    if (!this.bgMusic || this.muted) return;
    this.bgMusic.volume = this.getEffectiveMusicVolume();
    const playPromise = this.bgMusic.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          this.musicStarted = true;
        })
        .catch(() => {
          // Browser blocked autoplay until next user gesture — retry silently on next interaction
        });
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.bgMusic) {
      this.bgMusic.muted = this.muted;
      if (this.muted) {
        this.bgMusic.pause();
      } else {
        this.bgMusic.volume = this.getEffectiveMusicVolume();
        this.startMusic();
      }
    }
  }

  unlock() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.muted && (!this.bgMusic || this.bgMusic.paused)) {
      this.startMusic();
    }
  }

  tone({ freq = 440, endFreq = null, duration = 0.12, type = 'sine', gain = 0.08, delay = 0 }) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const vol = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.tone({ freq: 520, endFreq: 760, duration: 0.06, type: 'triangle', gain: 0.05 });
  }

  hover() {
    this.tone({ freq: 680, endFreq: 720, duration: 0.03, type: 'sine', gain: 0.025 });
  }

  step(isRunning) {
    const now = performance.now();
    const interval = isRunning ? 210 : 340;
    if (now - this.lastStepAt < interval) return;
    this.lastStepAt = now;
    this.tone({
      freq: isRunning ? 150 + Math.random() * 25 : 115 + Math.random() * 20,
      endFreq: 55,
      duration: 0.05,
      type: 'triangle',
      gain: isRunning ? 0.032 : 0.02,
    });
  }

  interact() {
    this.tone({ freq: 440, endFreq: 660, duration: 0.09, type: 'triangle', gain: 0.07 });
    this.tone({ freq: 660, endFreq: 880, duration: 0.11, type: 'sine', gain: 0.06, delay: 0.06 });
  }

  taskTap(progress = 0.5) {
    const base = 340 + progress * 420;
    this.tone({ freq: base, endFreq: base * 1.15, duration: 0.07, type: 'triangle', gain: 0.07 });
  }

  taskComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.tone({ freq: f, duration: 0.19, type: 'triangle', gain: 0.08, delay: i * 0.065 });
    });
  }

  taskMissed() {
    this.tone({ freq: 280, endFreq: 170, duration: 0.22, type: 'sawtooth', gain: 0.06 });
    this.tone({ freq: 210, endFreq: 120, duration: 0.28, type: 'sawtooth', gain: 0.06, delay: 0.15 });
  }

  pickup() {
    this.tone({ freq: 587, endFreq: 880, duration: 0.11, type: 'sine', gain: 0.07 });
    this.tone({ freq: 880, endFreq: 1175, duration: 0.13, type: 'sine', gain: 0.06, delay: 0.06 });
  }

  rest() {
    this.tone({ freq: 330, endFreq: 440, duration: 0.22, type: 'sine', gain: 0.06 });
    this.tone({ freq: 440, endFreq: 554, duration: 0.26, type: 'sine', gain: 0.055, delay: 0.14 });
  }

  distraction() {
    this.tone({ freq: 320, endFreq: 190, duration: 0.14, type: 'square', gain: 0.045 });
    this.tone({ freq: 240, endFreq: 150, duration: 0.16, type: 'square', gain: 0.04, delay: 0.09 });
  }

  challengePopup() {
    this.tone({ freq: 493.88, duration: 0.12, type: 'triangle', gain: 0.075 });
    this.tone({ freq: 739.99, duration: 0.14, type: 'triangle', gain: 0.075, delay: 0.08 });
    this.tone({ freq: 987.77, duration: 0.22, type: 'sine', gain: 0.07, delay: 0.16 });
  }

  tickUrgent() {
    this.tone({ freq: 880, duration: 0.05, type: 'square', gain: 0.03 });
  }

  ending(type) {
    if (type === 'survivor') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        this.tone({ freq: f, duration: 0.3, type: 'triangle', gain: 0.09, delay: i * 0.09 });
      });
    } else if (type === 'barely') {
      [440, 493.88, 523.25, 587.33].forEach((f, i) => {
        this.tone({ freq: f, duration: 0.25, type: 'sine', gain: 0.08, delay: i * 0.11 });
      });
    } else {
      [330, 293.66, 246.94, 196].forEach((f, i) => {
        this.tone({ freq: f, duration: 0.3, type: 'sawtooth', gain: 0.06, delay: i * 0.12 });
      });
    }
  }
}

export const sound = new SoundManager();
