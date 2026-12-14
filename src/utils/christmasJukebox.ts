// Pure Web Audio API 4-Song Christmas Music-Box Synthesizer + Festive Sound Effects

interface NoteEvent {
  freq: number; // Hz (0 = rest)
  beats: number;
  harmony?: number;
}

export interface ChristmasSong {
  id: number;
  defaultTitle: string;
  beatMs: number;
  waveType: OscillatorType;
  overtoneMultiplier: number;
  overtoneGain: number;
  notes: NoteEvent[];
}

// Note frequency table (Hz)
const G3 = 196.0;
const A3 = 220.0;
const B3 = 246.94;
const C4 = 261.63;
const D4 = 293.66;
const E4 = 329.63;
const F4 = 349.23;
const Fs4 = 369.99;
const G4 = 392.0;
const A4 = 440.0;
const Bb4 = 466.16;
const B4 = 493.88;
const C5 = 523.25;
const D5 = 587.33;
const E5 = 659.25;
const F5 = 698.46;
const G5 = 783.99;
const A5 = 880.0;

export const CHRISTMAS_SONGS: ChristmasSong[] = [
  {
    id: 1,
    defaultTitle: 'Jingle Bells',
    beatMs: 310,
    waveType: 'sine',
    overtoneMultiplier: 2,
    overtoneGain: 0.24,
    notes: [
      { freq: E5, beats: 1, harmony: C4 },
      { freq: E5, beats: 1 },
      { freq: E5, beats: 2, harmony: G4 },
      { freq: E5, beats: 1, harmony: C4 },
      { freq: E5, beats: 1 },
      { freq: E5, beats: 2, harmony: G4 },
      { freq: E5, beats: 1, harmony: C4 },
      { freq: G5, beats: 1 },
      { freq: C5, beats: 1.5, harmony: G4 },
      { freq: D5, beats: 0.5 },
      { freq: E5, beats: 4, harmony: C4 },
      { freq: F5, beats: 1, harmony: A4 },
      { freq: F5, beats: 1 },
      { freq: F5, beats: 1.5 },
      { freq: F5, beats: 0.5 },
      { freq: F5, beats: 1, harmony: G4 },
      { freq: E5, beats: 1 },
      { freq: E5, beats: 1 },
      { freq: E5, beats: 0.5 },
      { freq: E5, beats: 0.5 },
      { freq: E5, beats: 1, harmony: G4 },
      { freq: D5, beats: 1 },
      { freq: D5, beats: 1 },
      { freq: E5, beats: 1 },
      { freq: D5, beats: 2, harmony: G4 },
      { freq: G5, beats: 2, harmony: B4 },
      { freq: E5, beats: 1, harmony: C4 },
      { freq: E5, beats: 1 },
      { freq: E5, beats: 2, harmony: G4 },
      { freq: E5, beats: 1, harmony: C4 },
      { freq: E5, beats: 1 },
      { freq: E5, beats: 2, harmony: G4 },
      { freq: E5, beats: 1, harmony: C4 },
      { freq: G5, beats: 1 },
      { freq: C5, beats: 1.5, harmony: G4 },
      { freq: D5, beats: 0.5 },
      { freq: E5, beats: 4, harmony: C4 },
      { freq: F5, beats: 1, harmony: A4 },
      { freq: F5, beats: 1 },
      { freq: F5, beats: 1.5 },
      { freq: F5, beats: 0.5 },
      { freq: F5, beats: 1, harmony: G4 },
      { freq: E5, beats: 1 },
      { freq: E5, beats: 1 },
      { freq: E5, beats: 0.5 },
      { freq: E5, beats: 0.5 },
      { freq: G5, beats: 1, harmony: G4 },
      { freq: G5, beats: 1 },
      { freq: F5, beats: 1 },
      { freq: D5, beats: 1 },
      { freq: C5, beats: 4, harmony: C4 },
      { freq: 0, beats: 1.5 },
    ],
  },
  {
    id: 2,
    defaultTitle: 'We Wish You a Merry Christmas',
    beatMs: 320,
    waveType: 'sine',
    overtoneMultiplier: 2,
    overtoneGain: 0.28,
    notes: [
      // We wish you a Merry Christmas (3/4 feel)
      { freq: D4, beats: 1 },
      { freq: G4, beats: 1, harmony: B3 },
      { freq: G4, beats: 0.5 },
      { freq: A4, beats: 0.5 },
      { freq: G4, beats: 0.5 },
      { freq: Fs4, beats: 0.5 },
      { freq: E4, beats: 1, harmony: C4 },
      { freq: E4, beats: 1 },
      { freq: E4, beats: 1 },
      // We wish you a Merry Christmas
      { freq: A4, beats: 1, harmony: C4 },
      { freq: A4, beats: 0.5 },
      { freq: B4, beats: 0.5 },
      { freq: A4, beats: 0.5 },
      { freq: G4, beats: 0.5 },
      { freq: Fs4, beats: 1, harmony: D4 },
      { freq: D4, beats: 1 },
      { freq: D4, beats: 1 },
      // We wish you a Merry Christmas
      { freq: B4, beats: 1, harmony: D4 },
      { freq: B4, beats: 0.5 },
      { freq: C5, beats: 0.5 },
      { freq: B4, beats: 0.5 },
      { freq: A4, beats: 0.5 },
      { freq: G4, beats: 1, harmony: E4 },
      { freq: E4, beats: 1 },
      { freq: D4, beats: 0.5 },
      { freq: D4, beats: 0.5 },
      // And a Happy New Year
      { freq: E4, beats: 1, harmony: C4 },
      { freq: A4, beats: 1, harmony: D4 },
      { freq: Fs4, beats: 1 },
      { freq: G4, beats: 2.5, harmony: G3 },
      { freq: 0, beats: 0.5 },
      // Good tidings we bring
      { freq: D4, beats: 1 },
      { freq: G4, beats: 1, harmony: B3 },
      { freq: G4, beats: 1 },
      { freq: G4, beats: 1 },
      { freq: Fs4, beats: 2, harmony: D4 },
      { freq: Fs4, beats: 1 },
      { freq: G4, beats: 1, harmony: E4 },
      { freq: Fs4, beats: 1 },
      { freq: E4, beats: 1 },
      { freq: D4, beats: 2, harmony: A3 },
      { freq: A4, beats: 1, harmony: D4 },
      { freq: B4, beats: 1, harmony: G4 },
      { freq: A4, beats: 1 },
      { freq: G4, beats: 1 },
      { freq: D5, beats: 1, harmony: G4 },
      { freq: D4, beats: 1 },
      { freq: D4, beats: 0.5 },
      { freq: D4, beats: 0.5 },
      { freq: E4, beats: 1, harmony: C4 },
      { freq: A4, beats: 1, harmony: D4 },
      { freq: Fs4, beats: 1 },
      { freq: G4, beats: 3, harmony: G3 },
      { freq: 0, beats: 1.5 },
    ],
  },
  {
    id: 3,
    defaultTitle: 'Silent Night',
    beatMs: 460,
    waveType: 'sine',
    overtoneMultiplier: 2,
    overtoneGain: 0.14,
    notes: [
      // Silent night, holy night
      { freq: G4, beats: 1.5, harmony: C4 },
      { freq: A4, beats: 0.5 },
      { freq: G4, beats: 1 },
      { freq: E4, beats: 3, harmony: C4 },
      { freq: G4, beats: 1.5, harmony: C4 },
      { freq: A4, beats: 0.5 },
      { freq: G4, beats: 1 },
      { freq: E4, beats: 3, harmony: C4 },
      // All is calm, all is bright
      { freq: D5, beats: 2, harmony: G4 },
      { freq: D5, beats: 1 },
      { freq: B4, beats: 3, harmony: G4 },
      { freq: C5, beats: 2, harmony: E4 },
      { freq: C5, beats: 1 },
      { freq: G4, beats: 3, harmony: C4 },
      // Round yon virgin, mother and child
      { freq: A4, beats: 2, harmony: F4 },
      { freq: A4, beats: 1 },
      { freq: C5, beats: 1.5, harmony: F4 },
      { freq: B4, beats: 0.5 },
      { freq: A4, beats: 1 },
      { freq: G4, beats: 1.5, harmony: E4 },
      { freq: A4, beats: 0.5 },
      { freq: G4, beats: 1 },
      { freq: E4, beats: 3, harmony: C4 },
      // Sleep in heavenly peace
      { freq: D5, beats: 2, harmony: G4 },
      { freq: D5, beats: 1 },
      { freq: F5, beats: 1.5, harmony: G4 },
      { freq: D5, beats: 0.5 },
      { freq: B4, beats: 1 },
      { freq: C5, beats: 3, harmony: E4 },
      { freq: E5, beats: 3, harmony: C4 },
      { freq: C5, beats: 1.5, harmony: G4 },
      { freq: G4, beats: 0.5 },
      { freq: E4, beats: 1 },
      { freq: G4, beats: 1.5, harmony: G3 },
      { freq: F4, beats: 0.5 },
      { freq: D4, beats: 1 },
      { freq: C4, beats: 4, harmony: G3 },
      { freq: 0, beats: 1.5 },
    ],
  },
  {
    id: 4,
    defaultTitle: 'Deck the Halls',
    beatMs: 280,
    waveType: 'sine',
    overtoneMultiplier: 2,
    overtoneGain: 0.26,
    notes: [
      // Deck the halls with boughs of holly
      { freq: C5, beats: 1.5, harmony: F4 },
      { freq: Bb4, beats: 0.5 },
      { freq: A4, beats: 1, harmony: F4 },
      { freq: G4, beats: 1 },
      { freq: F4, beats: 1, harmony: C4 },
      { freq: G4, beats: 1 },
      { freq: A4, beats: 1, harmony: F4 },
      { freq: F4, beats: 1 },
      // Fa la la la la, la la la la
      { freq: G4, beats: 0.5, harmony: C4 },
      { freq: A4, beats: 0.5 },
      { freq: Bb4, beats: 0.5 },
      { freq: G4, beats: 0.5 },
      { freq: A4, beats: 1.5, harmony: F4 },
      { freq: G4, beats: 0.5 },
      { freq: F4, beats: 1, harmony: C4 },
      { freq: E4, beats: 1 },
      { freq: F4, beats: 2, harmony: C4 },
      // 'Tis the season to be jolly
      { freq: C5, beats: 1.5, harmony: F4 },
      { freq: Bb4, beats: 0.5 },
      { freq: A4, beats: 1, harmony: F4 },
      { freq: G4, beats: 1 },
      { freq: F4, beats: 1, harmony: C4 },
      { freq: G4, beats: 1 },
      { freq: A4, beats: 1, harmony: F4 },
      { freq: F4, beats: 1 },
      { freq: G4, beats: 0.5, harmony: C4 },
      { freq: A4, beats: 0.5 },
      { freq: Bb4, beats: 0.5 },
      { freq: G4, beats: 0.5 },
      { freq: A4, beats: 1.5, harmony: F4 },
      { freq: G4, beats: 0.5 },
      { freq: F4, beats: 1, harmony: C4 },
      { freq: E4, beats: 1 },
      { freq: F4, beats: 2, harmony: C4 },
      // Don we now our gay apparel
      { freq: G4, beats: 1.5, harmony: C4 },
      { freq: A4, beats: 0.5 },
      { freq: Bb4, beats: 1, harmony: G4 },
      { freq: G4, beats: 1 },
      { freq: A4, beats: 1.5, harmony: F4 },
      { freq: Bb4, beats: 0.5 },
      { freq: C5, beats: 1, harmony: F4 },
      { freq: G4, beats: 1 },
      { freq: A4, beats: 0.5 },
      { freq: B4, beats: 0.5 },
      { freq: C5, beats: 1, harmony: E4 },
      { freq: D5, beats: 0.5 },
      { freq: E5, beats: 0.5 },
      { freq: F5, beats: 1, harmony: A4 },
      { freq: E5, beats: 1 },
      { freq: D5, beats: 1 },
      { freq: C5, beats: 2, harmony: G4 },
      // Troll the ancient Yuletide carol
      { freq: C5, beats: 1.5, harmony: F4 },
      { freq: Bb4, beats: 0.5 },
      { freq: A4, beats: 1, harmony: F4 },
      { freq: G4, beats: 1 },
      { freq: F4, beats: 1, harmony: C4 },
      { freq: G4, beats: 1 },
      { freq: A4, beats: 1, harmony: F4 },
      { freq: F4, beats: 1 },
      { freq: D5, beats: 0.5, harmony: Bb4 },
      { freq: D5, beats: 0.5 },
      { freq: D5, beats: 0.5 },
      { freq: D5, beats: 0.5 },
      { freq: C5, beats: 1.5, harmony: F4 },
      { freq: Bb4, beats: 0.5 },
      { freq: A4, beats: 1, harmony: C4 },
      { freq: G4, beats: 1 },
      { freq: F4, beats: 3, harmony: C4 },
      { freq: 0, beats: 1.5 },
    ],
  },
];

export function getSongById(id: number): ChristmasSong {
  return CHRISTMAS_SONGS.find((s) => s.id === id) ?? CHRISTMAS_SONGS[0];
}

export class ChristmasJukebox {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private noteIndex = 0;
  private currentSongId = 1;
  private volume = 0.7;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.55, this.ctx.currentTime);
      this.sfxGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playChimeTone(
    freq: number,
    durationSec: number,
    gainPeak: number,
    song: ChristmasSong,
    destination: AudioNode | null
  ) {
    if (!this.ctx || !destination || freq <= 0) return;

    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    osc1.type = song.waveType;
    osc1.frequency.setValueAtTime(freq, now);

    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.55);

    osc1.connect(g1);
    g1.connect(destination);

    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * song.overtoneMultiplier, now);

    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(gainPeak * song.overtoneGain, now + 0.008);
    g2.gain.exponentialRampToValueAtTime(
      0.0001,
      now + Math.min(durationSec * 0.85, 0.5)
    );

    osc2.connect(g2);
    g2.connect(destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec + 0.6);
    osc2.stop(now + Math.min(durationSec * 0.85, 0.5) + 0.06);
  }

  private scheduleNext() {
    if (!this.isPlaying) return;

    const song = getSongById(this.currentSongId);
    const note = song.notes[this.noteIndex % song.notes.length];
    const durationMs = note.beats * song.beatMs;

    if (note.freq > 0) {
      this.playChimeTone(
        note.freq,
        durationMs / 1000,
        0.16,
        song,
        this.masterGain
      );
    }
    if (note.harmony && note.harmony > 0) {
      this.playChimeTone(
        note.harmony,
        (durationMs / 1000) * 1.35,
        0.065,
        song,
        this.masterGain
      );
    }

    this.noteIndex = (this.noteIndex + 1) % song.notes.length;

    this.timerId = window.setTimeout(() => {
      this.scheduleNext();
    }, durationMs);
  }

  setSong(songId: number) {
    this.currentSongId = songId;
    this.noteIndex = 0;
    if (this.isPlaying) {
      if (this.timerId !== null) {
        window.clearTimeout(this.timerId);
        this.timerId = null;
      }
      this.scheduleNext();
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && this.isPlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(
        Math.max(this.volume, 0.0001),
        now,
        0.06
      );
    }
  }

  async start(songId?: number): Promise<boolean> {
    if (typeof songId === 'number') {
      this.currentSongId = songId;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (this.isPlaying) return true;
    this.isPlaying = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(
      Math.max(this.masterGain.gain.value, 0.0001),
      now
    );
    this.masterGain.gain.linearRampToValueAtTime(
      Math.max(this.volume, 0.0001),
      now + 0.3
    );

    this.scheduleNext();
    return true;
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(
        Math.max(this.masterGain.gain.value, 0.0001),
        now
      );
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.22);
    }
  }

  // Magical ascending celesta sparkle chime when opening the wax-sealed envelope
  async playEnvelopeOpenChime() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    const chord = [C5, E5, G5, A5, 1046.5];
    chord.forEach((freq, idx) => {
      const startTime = ctx.currentTime + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.16, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.1);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(startTime);
      osc.stop(startTime + 1.15);
    });
  }

  // Twinkling sleigh bell shimmer when Santa flies across the sky
  async playSleighChime() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    const notes = [1318.5, 1567.98, 2093.0, 1760.0, 2093.0];
    notes.forEach((freq, idx) => {
      const startTime = ctx.currentTime + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.08, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.45);

      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(startTime);
      osc.stop(startTime + 0.5);
    });
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.sfxGain = null;
    }
  }
}
