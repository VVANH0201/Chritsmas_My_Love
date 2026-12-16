/**
 * Web Audio API synthesizer for gentle Christmas music-box BGM and playful SFX.
 * Zero external dependencies — works offline immediately.
 */
(function () {
  const NOTE_FREQ = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
    G3: 196.0, A3: 220.0, B3: 246.94, C3: 130.81, F3: 174.61, D3: 146.83, E3: 164.81,
  };

  // Gentle music-box melody: "We Wish You a Merry Christmas" + dreamy lullaby phrasing
  const MELODY = [
    ["G4", 0.5, "C3"], ["C5", 0.5, null], ["C5", 0.25, "G3"], ["D5", 0.25, null], ["C5", 0.25, null], ["B4", 0.25, null],
    ["A4", 0.5, "F3"], ["A4", 0.5, null], ["A4", 0.5, "C3"],
    ["D5", 0.5, "D3"], ["D5", 0.25, null], ["E5", 0.25, null], ["D5", 0.25, null], ["C5", 0.25, null],
    ["B4", 0.5, "G3"], ["G4", 0.5, null], ["G4", 0.5, "G3"],
    ["E5", 0.5, "C3"], ["E5", 0.25, null], ["F5", 0.25, null], ["E5", 0.25, null], ["D5", 0.25, null],
    ["C5", 0.5, "A3"], ["A4", 0.5, null], ["G4", 0.25, "F3"], ["G4", 0.25, null],
    ["A4", 0.5, "D3"], ["D5", 0.5, "G3"], ["B4", 0.5, null], ["C5", 1.0, "C3"],
    // Gentle interlude ("Silent Night" motif)
    ["G4", 0.75, "C3"], ["A4", 0.25, null], ["G4", 0.5, "G3"], ["E4", 1.0, "C3"],
    ["G4", 0.75, "C3"], ["A4", 0.25, null], ["G4", 0.5, "G3"], ["E4", 1.0, "C3"],
    ["D5", 0.75, "G3"], ["D5", 0.25, null], ["B4", 1.0, "G3"],
    ["C5", 0.75, "C3"], ["C5", 0.25, null], ["G4", 1.0, "C3"],
  ];

  class ChristmasAudio {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.isMuted = false;
      this.stepIndex = 0;
      this.timerId = null;
      this.masterGain = null;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume();
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.42;
      this.masterGain.connect(this.ctx.destination);
    }

    playMusicBoxNote(freq, duration, volume = 0.22, type = "sine") {
      if (!this.ctx || !freq || this.isMuted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 1.45);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration * 1.5);
    }

    startBgm() {
      this.init();
      if (this.isPlaying) return;
      this.isPlaying = true;
      this._scheduleNext();
    }

    _scheduleNext() {
      if (!this.isPlaying) return;
      const [note, beats, bass] = MELODY[this.stepIndex % MELODY.length];
      const tempoMs = 540;
      const durSec = (beats * tempoMs) / 1000;

      if (!this.isMuted && this.ctx) {
        this.playMusicBoxNote(NOTE_FREQ[note], durSec, 0.2, "triangle");
        // Soft harmonic sparkle an octave higher
        if (NOTE_FREQ[note]) {
          this.playMusicBoxNote(NOTE_FREQ[note] * 2, durSec * 0.65, 0.045, "sine");
        }
        if (bass && NOTE_FREQ[bass]) {
          this.playMusicBoxNote(NOTE_FREQ[bass], durSec * 1.6, 0.14, "sine");
        }
      }

      this.stepIndex = (this.stepIndex + 1) % MELODY.length;
      this.timerId = setTimeout(() => this._scheduleNext(), beats * tempoMs);
    }

    toggleMute() {
      this.init();
      this.isMuted = !this.isMuted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.42, this.ctx.currentTime, 0.04);
      }
      if (!this.isMuted && !this.isPlaying) {
        this.startBgm();
      }
      return this.isMuted;
    }

    playJump() {
      this.init();
      if (!this.ctx || this.isMuted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.12);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.15);
    }

    playCollect() {
      this.init();
      if (!this.ctx || this.isMuted) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        setTimeout(() => this.playMusicBoxNote(f, 0.28, 0.22, "triangle"), i * 60);
      });
    }

    playVictory() {
      this.init();
      if (!this.ctx || this.isMuted) return;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((f, i) => {
        setTimeout(() => this.playMusicBoxNote(f, 0.65, 0.22, "triangle"), i * 90);
      });
    }

    playPop() {
      this.init();
      if (!this.ctx || this.isMuted) return;
      this.playMusicBoxNote(659.25, 0.18, 0.2, "sine");
      setTimeout(() => this.playMusicBoxNote(880, 0.24, 0.2, "triangle"), 55);
    }

    playKeyTap() {
      this.init();
      if (!this.ctx || this.isMuted) return;
      this.playMusicBoxNote(587.33, 0.09, 0.14, "sine");
    }

    playError() {
      this.init();
      if (!this.ctx || this.isMuted) return;
      this.playMusicBoxNote(220, 0.16, 0.18, "triangle");
      setTimeout(() => this.playMusicBoxNote(185, 0.22, 0.18, "triangle"), 95);
    }
  }

  window.christmasAudio = new ChristmasAudio();
})();
