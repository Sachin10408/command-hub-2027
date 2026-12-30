export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.musicEl = new Audio();
    this.musicEl.preload = 'metadata';
    this.musicEl.loop = true;

    this.muted = false;
    this.musicVolume = 0.55;
    this.sfxVolume = 0.7;
    this.lastSfxAt = new Map();
    this.currentPlaylist = [];
    this.currentTrackIndex = 0;
    this.fallbackTimer = null;
    this.fallbackOscs = [];
    this.duckTimer = null;
    this.onTrackChange = null;
    this.onPlayStateChange = null;

    this.musicEl.addEventListener('play', () => {
      this.onPlayStateChange?.(true);
    });
    this.musicEl.addEventListener('pause', () => {
      this.onPlayStateChange?.(false);
    });
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  applyVolumes() {
    const effMusic = this.muted ? 0 : this.musicVolume;
    const effSfx = this.muted ? 0 : this.sfxVolume;
    this.musicEl.volume = Math.max(0, Math.min(1, effMusic));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(effSfx, this.ctx.currentTime, 0.02);
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.applyVolumes();
    if (this.muted) {
      this.stopFallbackSynth();
    } else if (this.currentPlaylist.length && this.musicEl.paused && !this.musicEl.src) {
      this.startFallbackSynth();
    }
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    this.applyVolumes();
  }

  canTrigger(key, cooldownMs = 65) {
    const now = performance.now();
    const prev = this.lastSfxAt.get(key) || 0;
    if (now - prev < cooldownMs) return false;
    this.lastSfxAt.set(key, now);
    return true;
  }

  duckMusic(durationMs = 450, factor = 0.3) {
    if (this.muted) return;
    clearTimeout(this.duckTimer);
    this.musicEl.volume = Math.max(0, Math.min(1, this.musicVolume * factor));
    this.duckTimer = setTimeout(() => {
      this.applyVolumes();
    }, durationMs);
  }

  stopMusic() {
    clearTimeout(this.duckTimer);
    this.stopFallbackSynth();
    this.musicEl.pause();
    this.musicEl.removeAttribute('src');
    this.musicEl.load();
    this.onPlayStateChange?.(false);
  }

  stopFallbackSynth() {
    clearInterval(this.fallbackTimer);
    this.fallbackTimer = null;
    this.fallbackOscs.forEach((o) => {
      try { o.stop(); o.disconnect(); } catch {}
    });
    this.fallbackOscs = [];
  }

  startFallbackSynth() {
    this.unlock();
    if (!this.ctx || this.muted) return;
    this.stopFallbackSynth();

    const chords = [
      [261.63, 329.63, 392.0],
      [293.66, 369.99, 440.0],
      [246.94, 311.13, 392.0],
      [220.0, 277.18, 329.63]
    ];
    let step = 0;

    const playChord = () => {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const chord = chords[step % chords.length];
      step += 1;

      chord.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.035 * this.musicVolume, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 1.9);
        this.fallbackOscs.push(osc);
      });
    };

    playChord();
    this.fallbackTimer = setInterval(playChord, 1900);
    this.onPlayStateChange?.(true);
  }

  async setPlaylist(songs = [], autoPlay = true) {
    this.currentPlaylist = Array.isArray(songs) ? songs : [];
    this.currentTrackIndex = 0;
    this.stopMusic();
    if (!this.currentPlaylist.length) return;

    const track = this.currentPlaylist[0];
    this.onTrackChange?.(track, 0, this.currentPlaylist.length);
    if (autoPlay) {
      await this.playTrackAt(0);
    }
  }

  async switchTrack() {
    if (this.currentPlaylist.length <= 1) return;
    const nextIdx = (this.currentTrackIndex + 1) % this.currentPlaylist.length;
    await this.playTrackAt(nextIdx);
  }

  async playTrackAt(index) {
    if (!this.currentPlaylist.length) return;
    this.currentTrackIndex = ((index % this.currentPlaylist.length) + this.currentPlaylist.length) % this.currentPlaylist.length;
    const track = this.currentPlaylist[this.currentTrackIndex];
    this.onTrackChange?.(track, this.currentTrackIndex, this.currentPlaylist.length);

    this.stopFallbackSynth();
    this.musicEl.pause();
    this.musicEl.src = track.file;
    this.applyVolumes();

    try {
      await this.musicEl.play();
    } catch {
      this.startFallbackSynth();
    }
  }

  async toggleMusic() {
    this.unlock();
    if (!this.currentPlaylist.length) return;
    if (this.fallbackTimer) {
      this.stopFallbackSynth();
      this.onPlayStateChange?.(false);
      return;
    }
    if (this.musicEl.paused) {
      if (!this.musicEl.src) {
        await this.playTrackAt(this.currentTrackIndex);
      } else {
        try {
          await this.musicEl.play();
        } catch {
          this.startFallbackSynth();
        }
      }
    } else {
      this.musicEl.pause();
    }
  }

  playClick() {
    if (this.muted || !this.canTrigger('click', 55)) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.055);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  playBalloonPop() {
    if (this.muted || !this.canTrigger('pop', 70)) return;
    this.unlock();
    this.duckMusic(220, 0.55);
    if (navigator.vibrate) navigator.vibrate(12);
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.12);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playPaperRustle() {
    if (this.muted || !this.canTrigger('paper', 140)) return;
    this.unlock();
    if (!this.ctx) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.14);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.22;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start();
  }

  playSaveChime() {
    if (this.muted || !this.canTrigger('save', 200)) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [587.33, 880].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.16, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.24);
    });
  }

  playRideSfx(rideId) {
    if (this.muted) return;
    this.unlock();
    this.duckMusic(1200, 0.25);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (rideId === 'jet') {
      // Cabin chime
      const chime = this.ctx.createOscillator();
      const chimeGain = this.ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(784, now);
      chimeGain.gain.setValueAtTime(0.18, now);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      chime.connect(chimeGain);
      chimeGain.connect(this.sfxGain);
      chime.start(now);
      chime.stop(now + 0.48);

      // Jet spool-up
      const jet = this.ctx.createOscillator();
      const jetGain = this.ctx.createGain();
      jet.type = 'sawtooth';
      jet.frequency.setValueAtTime(95, now + 0.15);
      jet.frequency.exponentialRampToValueAtTime(420, now + 1.5);
      jetGain.gain.setValueAtTime(0.08, now + 0.15);
      jetGain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
      jet.connect(jetGain);
      jetGain.connect(this.sfxGain);
      jet.start(now + 0.15);
      jet.stop(now + 1.65);
      return;
    }

    const profiles = {
      bmw: { start: 82, peak: 270, type: 'sawtooth' },
      porsche: { start: 115, peak: 390, type: 'sawtooth' },
      mercedes: { start: 70, peak: 210, type: 'triangle' }
    };
    const cfg = profiles[rideId] || profiles.bmw;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = cfg.type;
    osc.frequency.setValueAtTime(cfg.start, now);
    osc.frequency.exponentialRampToValueAtTime(cfg.peak, now + 0.55);
    osc.frequency.exponentialRampToValueAtTime(cfg.start * 1.35, now + 1.25);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 1.35);
  }

  playSkyCracker() {
    if (this.muted || !this.canTrigger('cracker', 240)) return;
    this.unlock();
    this.duckMusic(400, 0.45);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const whistle = this.ctx.createOscillator();
    const wGain = this.ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(420, now);
    whistle.frequency.exponentialRampToValueAtTime(1450, now + 0.28);
    wGain.gain.setValueAtTime(0.09, now);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    whistle.connect(wGain);
    wGain.connect(this.sfxGain);
    whistle.start(now);
    whistle.stop(now + 0.32);

    const boom = this.ctx.createOscillator();
    const bGain = this.ctx.createGain();
    boom.type = 'triangle';
    boom.frequency.setValueAtTime(135, now + 0.29);
    boom.frequency.exponentialRampToValueAtTime(34, now + 0.72);
    bGain.gain.setValueAtTime(0.32, now + 0.29);
    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    boom.connect(bGain);
    bGain.connect(this.sfxGain);
    boom.start(now + 0.29);
    boom.stop(now + 0.78);
  }
}
