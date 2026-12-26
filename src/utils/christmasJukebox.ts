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
  // 5. New Year — Auld Lang Syne
  {
    id: 5,
    defaultTitle: 'Auld Lang Syne',
    beatMs: 410,
    waveType: 'sine',
    overtoneMultiplier: 2,
    overtoneGain: 0.22,
    notes: [
      { freq: C4, beats: 1 },
      { freq: F4, beats: 1.5, harmony: C4 },
      { freq: F4, beats: 0.5 },
      { freq: F4, beats: 1 },
      { freq: A4, beats: 1, harmony: C4 },
      { freq: G4, beats: 1.5, harmony: Bb4 },
      { freq: F4, beats: 0.5 },
      { freq: G4, beats: 1 },
      { freq: A4, beats: 1 },
      { freq: F4, beats: 1.5, harmony: C4 },
      { freq: F4, beats: 0.5 },
      { freq: A4, beats: 1 },
      { freq: C5, beats: 1, harmony: F4 },
      { freq: D5, beats: 3, harmony: Bb4 },
      { freq: D5, beats: 1 },
      { freq: C5, beats: 1.5, harmony: A4 },
      { freq: A4, beats: 0.5 },
      { freq: A4, beats: 1 },
      { freq: F4, beats: 1 },
      { freq: G4, beats: 1.5, harmony: Bb4 },
      { freq: F4, beats: 0.5 },
      { freq: G4, beats: 1 },
      { freq: A4, beats: 1 },
      { freq: F4, beats: 1.5, harmony: C4 },
      { freq: D4, beats: 0.5 },
      { freq: D4, beats: 1 },
      { freq: C4, beats: 1 },
      { freq: F4, beats: 3, harmony: C4 },
      { freq: 0, beats: 1.5 },
    ],
  },
  // 6. Diwali — Golden Diya (Raga Yaman inspired luminous melody)
  {
    id: 6,
    defaultTitle: 'Golden Diya (Raga Yaman)',
    beatMs: 360,
    waveType: 'triangle',
    overtoneMultiplier: 3,
    overtoneGain: 0.14,
    notes: [
      { freq: G4, beats: 1, harmony: C4 },
      { freq: A4, beats: 1 },
      { freq: B4, beats: 1, harmony: D4 },
      { freq: C5, beats: 1.5, harmony: G4 },
      { freq: B4, beats: 0.5 },
      { freq: A4, beats: 1 },
      { freq: G4, beats: 2, harmony: C4 },
      { freq: Fs4, beats: 1 },
      { freq: G4, beats: 1, harmony: D4 },
      { freq: A4, beats: 1.5 },
      { freq: B4, beats: 0.5 },
      { freq: D5, beats: 2, harmony: G4 },
      { freq: E5, beats: 1, harmony: C5 },
      { freq: D5, beats: 1 },
      { freq: C5, beats: 1.5, harmony: G4 },
      { freq: B4, beats: 0.5 },
      { freq: A4, beats: 1 },
      { freq: G4, beats: 1 },
      { freq: Fs4, beats: 1 },
      { freq: G4, beats: 3, harmony: D4 },
      { freq: 0, beats: 1.2 },
    ],
  },
  // 7. Eid — Moonlit Crescent (serene starry modal chime)
  {
    id: 7,
    defaultTitle: 'Moonlit Crescent Chime',
    beatMs: 430,
    waveType: 'sine',
    overtoneMultiplier: 2,
    overtoneGain: 0.18,
    notes: [
      { freq: D4, beats: 1.5, harmony: A3 },
      { freq: Fs4, beats: 1 },
      { freq: G4, beats: 1.5, harmony: D4 },
      { freq: A4, beats: 2, harmony: D4 },
      { freq: Bb4, beats: 1 },
      { freq: A4, beats: 1 },
      { freq: G4, beats: 1.5, harmony: D4 },
      { freq: Fs4, beats: 0.5 },
      { freq: E4, beats: 2, harmony: A3 },
      { freq: A4, beats: 1.5, harmony: D4 },
      { freq: Bb4, beats: 0.5 },
      { freq: D5, beats: 2, harmony: A4 },
      { freq: C5, beats: 1 },
      { freq: Bb4, beats: 1 },
      { freq: A4, beats: 1.5, harmony: D4 },
      { freq: G4, beats: 0.5 },
      { freq: Fs4, beats: 1.5 },
      { freq: D4, beats: 3, harmony: A3 },
      { freq: 0, beats: 1.5 },
    ],
  },
  // 8. Holi — Spring Gulal Dance (bright pentatonic Raga Bhupali)
  {
    id: 8,
    defaultTitle: 'Spring Gulal Melody',
    beatMs: 265,
    waveType: 'triangle',
    overtoneMultiplier: 2,
    overtoneGain: 0.2,
    notes: [
      { freq: C5, beats: 0.75, harmony: C4 },
      { freq: D5, beats: 0.75 },
      { freq: E5, beats: 1.5, harmony: G4 },
      { freq: G5, beats: 1 },
      { freq: E5, beats: 1 },
      { freq: D5, beats: 1 },
      { freq: C5, beats: 2, harmony: G4 },
      { freq: A4, beats: 0.75, harmony: C4 },
      { freq: C5, beats: 0.75 },
      { freq: D5, beats: 1.5, harmony: G4 },
      { freq: E5, beats: 1 },
      { freq: G5, beats: 1 },
      { freq: A5, beats: 1.5, harmony: C5 },
      { freq: G5, beats: 1 },
      { freq: E5, beats: 1 },
      { freq: D5, beats: 1 },
      { freq: C5, beats: 2.5, harmony: C4 },
      { freq: 0, beats: 1 },
    ],
  },
  // 9. Birthday — Happy Birthday to You
  {
    id: 9,
    defaultTitle: 'Happy Birthday Chime',
    beatMs: 320,
    waveType: 'sine',
    overtoneMultiplier: 2,
    overtoneGain: 0.26,
    notes: [
      { freq: C4, beats: 0.75 },
      { freq: C4, beats: 0.25 },
      { freq: D4, beats: 1, harmony: G3 },
      { freq: C4, beats: 1, harmony: E4 },
      { freq: F4, beats: 1, harmony: C4 },
      { freq: E4, beats: 2, harmony: C4 },
      { freq: C4, beats: 0.75 },
      { freq: C4, beats: 0.25 },
      { freq: D4, beats: 1, harmony: G3 },
      { freq: C4, beats: 1, harmony: E4 },
      { freq: G4, beats: 1, harmony: D4 },
      { freq: F4, beats: 2, harmony: C4 },
      { freq: C4, beats: 0.75 },
      { freq: C4, beats: 0.25 },
      { freq: C5, beats: 1, harmony: E4 },
      { freq: A4, beats: 1, harmony: F4 },
      { freq: F4, beats: 1, harmony: C4 },
      { freq: E4, beats: 1, harmony: C4 },
      { freq: D4, beats: 2, harmony: G3 },
      { freq: Bb4, beats: 0.75 },
      { freq: Bb4, beats: 0.25 },
      { freq: A4, beats: 1, harmony: F4 },
      { freq: F4, beats: 1, harmony: C4 },
      { freq: G4, beats: 1, harmony: D4 },
      { freq: F4, beats: 3, harmony: C4 },
      { freq: 0, beats: 1.5 },
    ],
  },
  // 10. Romance — Velvet Rose Waltz (Valentine / Anniversary / Wedding)
  {
    id: 10,
    defaultTitle: 'Velvet Rose Waltz',
    beatMs: 420,
    waveType: 'sine',
    overtoneMultiplier: 2,
    overtoneGain: 0.16,
    notes: [
      { freq: G5, beats: 2, harmony: C4 },
      { freq: E5, beats: 1 },
      { freq: F5, beats: 2, harmony: G4 },
      { freq: D5, beats: 1 },
      { freq: E5, beats: 2, harmony: C4 },
      { freq: C5, beats: 1 },
      { freq: D5, beats: 2, harmony: G4 },
      { freq: B4, beats: 1 },
      { freq: C5, beats: 2, harmony: A3 },
      { freq: A4, beats: 1 },
      { freq: B4, beats: 2, harmony: G3 },
      { freq: G4, beats: 1 },
      { freq: A4, beats: 2, harmony: F4 },
      { freq: C5, beats: 1 },
      { freq: D5, beats: 3, harmony: G4 },
      { freq: 0, beats: 1.5 },
    ],
  },
  // 11. Celebration Hymn — Ode to Joy (Easter / Mother's / Father's / Thanksgiving)
  {
    id: 11,
    defaultTitle: 'Joyful Celebration Hymn',
    beatMs: 360,
    waveType: 'sine',
    overtoneMultiplier: 2,
    overtoneGain: 0.22,
    notes: [
      { freq: E5, beats: 1, harmony: C4 },
      { freq: E5, beats: 1 },
      { freq: F5, beats: 1, harmony: G4 },
      { freq: G5, beats: 1, harmony: C4 },
      { freq: G5, beats: 1, harmony: G4 },
      { freq: F5, beats: 1 },
      { freq: E5, beats: 1, harmony: C4 },
      { freq: D5, beats: 1 },
      { freq: C5, beats: 1, harmony: G4 },
      { freq: C5, beats: 1 },
      { freq: D5, beats: 1 },
      { freq: E5, beats: 1, harmony: C4 },
      { freq: E5, beats: 1.5, harmony: G4 },
      { freq: D5, beats: 0.5 },
      { freq: D5, beats: 2, harmony: G3 },
      { freq: E5, beats: 1, harmony: C4 },
      { freq: E5, beats: 1 },
      { freq: F5, beats: 1, harmony: G4 },
      { freq: G5, beats: 1, harmony: C4 },
      { freq: G5, beats: 1, harmony: G4 },
      { freq: F5, beats: 1 },
      { freq: E5, beats: 1, harmony: C4 },
      { freq: D5, beats: 1 },
      { freq: C5, beats: 1, harmony: G4 },
      { freq: C5, beats: 1 },
      { freq: D5, beats: 1 },
      { freq: E5, beats: 1, harmony: C4 },
      { freq: D5, beats: 1.5, harmony: G4 },
      { freq: C5, beats: 0.5 },
      { freq: C5, beats: 2.5, harmony: C4 },
      { freq: 0, beats: 1.5 },
    ],
  },
];

export function getDefaultSongIdForOccasion(occasionId: string): number {
  switch (occasionId) {
    case 'new-year':
      return 5;
    case 'diwali':
      return 6;
    case 'eid':
      return 7;
    case 'holi':
      return 8;
    case 'birthday':
      return 9;
    case 'valentine':
    case 'anniversary':
    case 'wedding':
      return 10;
    case 'easter':
    case 'mothers-day':
    case 'fathers-day':
    case 'thanksgiving':
      return 11;
    default:
      return 1;
  }
}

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

  // Helper: create a shaped procedural noise buffer for tactile paper/wax foley
  private createNoiseBuffer(
    ctx: AudioContext,
    durationSec: number,
    shaper: (sampleIndex: number, totalSamples: number, white: number) => number
  ): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const totalSamples = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(2, totalSamples, sampleRate);

    for (let ch = 0; ch < 2; ch += 1) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < totalSamples; i += 1) {
        const white = Math.random() * 2 - 1;
        data[i] = shaper(i, totalSamples, white);
      }
    }
    return buffer;
  }

  // Synthesize crisp brittle wax seal crack + warm molten sizzle
  private scheduleWaxCrack(ctx: AudioContext, startTime: number, dest: AudioNode) {
    // 1. Sharp wax snap transient
    const snapBuf = this.createNoiseBuffer(ctx, 0.085, (i, total, white) => {
      const t = i / total;
      const env = Math.pow(1 - t, 4.5);
      // Micro double-crack fracture
      const secondCrack = t > 0.28 && t < 0.45 ? 1.45 : 1;
      return white * env * secondCrack;
    });
    const snapSrc = ctx.createBufferSource();
    snapSrc.buffer = snapBuf;

    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = 'bandpass';
    snapFilter.frequency.setValueAtTime(2400, startTime);
    snapFilter.frequency.exponentialRampToValueAtTime(1100, startTime + 0.08);
    snapFilter.Q.setValueAtTime(1.8, startTime);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.42, startTime);
    snapGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.085);

    snapSrc.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(dest);
    snapSrc.start(startTime);

    // 2. Subtle deep seal-release thump
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'triangle';
    thumpOsc.frequency.setValueAtTime(145, startTime);
    thumpOsc.frequency.exponentialRampToValueAtTime(48, startTime + 0.07);
    thumpGain.gain.setValueAtTime(0.18, startTime);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.075);
    thumpOsc.connect(thumpGain);
    thumpGain.connect(dest);
    thumpOsc.start(startTime);
    thumpOsc.stop(startTime + 0.08);

    // 3. Soft incandescent molten wax crackle
    const sizzleBuf = this.createNoiseBuffer(ctx, 0.46, (i, total, white) => {
      const t = i / total;
      const env = Math.sin(Math.min(1, t * 4) * (Math.PI / 2)) * Math.pow(1 - t, 1.8);
      const pop = Math.random() > 0.985 ? 2.4 : 0.45;
      return white * env * pop;
    });
    const sizzleSrc = ctx.createBufferSource();
    sizzleSrc.buffer = sizzleBuf;

    const sizzleFilter = ctx.createBiquadFilter();
    sizzleFilter.type = 'highpass';
    sizzleFilter.frequency.setValueAtTime(4200, startTime);

    const sizzleGain = ctx.createGain();
    sizzleGain.gain.setValueAtTime(0.14, startTime + 0.03);
    sizzleGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.48);

    sizzleSrc.connect(sizzleFilter);
    sizzleFilter.connect(sizzleGain);
    sizzleGain.connect(dest);
    sizzleSrc.start(startTime + 0.02);
  }

  // Synthesize fibrous luxury envelope ripping / unsealing sound
  private scheduleEnvelopeRip(ctx: AudioContext, startTime: number, dest: AudioNode) {
    const duration = 0.46;
    let pinkB0 = 0;
    let pinkB1 = 0;
    let pinkB2 = 0;

    // Rapid stochastic fiber-tear impulses modulated over the rip arc
    const ripBuf = this.createNoiseBuffer(ctx, duration, (i, total, white) => {
      const t = i / total;
      // Pink-ish warmth filter
      pinkB0 = 0.997 * pinkB0 + white * 0.029;
      pinkB1 = 0.985 * pinkB1 + white * 0.032;
      pinkB2 = 0.95 * pinkB2 + white * 0.048;
      const warmNoise = pinkB0 + pinkB1 + pinkB2 + white * 0.48;

      // Fiber tear flutter (irregular 38-62Hz tearing grain)
      const flutter =
        0.55 +
        0.45 *
          Math.sin(t * Math.PI * 36 + Math.sin(t * Math.PI * 11) * 2.2) *
          (0.75 + Math.random() * 0.45);
      // Smooth attack, energetic middle tear, crisp release tail
      const attack = Math.min(1, t / 0.08);
      const release = Math.pow(1 - Math.max(0, (t - 0.58) / 0.42), 1.6);
      return warmNoise * flutter * attack * release * 0.85;
    });

    const ripSrc = ctx.createBufferSource();
    ripSrc.buffer = ripBuf;

    // Primary fibrous tear bandpass sweeping upward as seam opens
    const tearBand = ctx.createBiquadFilter();
    tearBand.type = 'bandpass';
    tearBand.frequency.setValueAtTime(1150, startTime);
    tearBand.frequency.linearRampToValueAtTime(2850, startTime + duration * 0.52);
    tearBand.frequency.exponentialRampToValueAtTime(1450, startTime + duration);
    tearBand.Q.setValueAtTime(1.45, startTime);

    const tearGain = ctx.createGain();
    tearGain.gain.setValueAtTime(0.001, startTime);
    tearGain.gain.linearRampToValueAtTime(0.46, startTime + 0.045);
    tearGain.gain.setValueAtTime(0.42, startTime + duration * 0.62);
    tearGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    // Secondary crisp upper paper-edge crackle
    const edgeHigh = ctx.createBiquadFilter();
    edgeHigh.type = 'highpass';
    edgeHigh.frequency.setValueAtTime(3400, startTime);

    const edgeGain = ctx.createGain();
    edgeGain.gain.setValueAtTime(0.18, startTime);
    edgeGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    // Warm heavyweight stock body resonance
    const bodyBand = ctx.createBiquadFilter();
    bodyBand.type = 'bandpass';
    bodyBand.frequency.setValueAtTime(420, startTime);
    bodyBand.Q.setValueAtTime(1.1, startTime);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.24, startTime);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    ripSrc.connect(tearBand);
    tearBand.connect(tearGain);
    tearGain.connect(dest);

    ripSrc.connect(edgeHigh);
    edgeHigh.connect(edgeGain);
    edgeGain.connect(dest);

    ripSrc.connect(bodyBand);
    bodyBand.connect(bodyGain);
    bodyGain.connect(dest);

    ripSrc.start(startTime);
  }

  // Synthesize heavyweight cotton cardstock rustling & sliding out of the velvet pocket
  private schedulePaperRustleSlide(
    ctx: AudioContext,
    startTime: number,
    dest: AudioNode
  ) {
    const duration = 0.68;
    let prev = 0;

    const slideBuf = this.createNoiseBuffer(ctx, duration, (i, total, white) => {
      const t = i / total;
      // Smooth slight low-pass interpolation for silky cotton-paper friction
      prev = prev * 0.58 + white * 0.42;

      // Two organic rustle swells: initial friction pull + card clearing pocket lip
      const swell1 = Math.sin(Math.min(1, t / 0.58) * Math.PI);
      const swell2 = t > 0.46 ? Math.sin(((t - 0.46) / 0.54) * Math.PI) * 0.72 : 0;
      const microCrease = 0.84 + 0.16 * Math.sin(t * Math.PI * 19);
      return prev * (swell1 * 0.9 + swell2) * microCrease;
    });

    const slideSrc = ctx.createBufferSource();
    slideSrc.buffer = slideBuf;

    const frictionFilter = ctx.createBiquadFilter();
    frictionFilter.type = 'bandpass';
    frictionFilter.frequency.setValueAtTime(760, startTime);
    frictionFilter.frequency.exponentialRampToValueAtTime(2150, startTime + 0.34);
    frictionFilter.frequency.exponentialRampToValueAtTime(1050, startTime + duration);
    frictionFilter.Q.setValueAtTime(0.95, startTime);

    const slideGain = ctx.createGain();
    slideGain.gain.setValueAtTime(0.001, startTime);
    slideGain.gain.linearRampToValueAtTime(0.38, startTime + 0.12);
    slideGain.gain.linearRampToValueAtTime(0.28, startTime + 0.44);
    slideGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    // Subtle crisp paper air sheen
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.setValueAtTime(3600, startTime);
    airFilter.Q.setValueAtTime(0.8, startTime);

    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.11, startTime + 0.08);
    airGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    slideSrc.connect(frictionFilter);
    frictionFilter.connect(slideGain);
    slideGain.connect(dest);

    slideSrc.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(dest);

    slideSrc.start(startTime);
  }

  // Choreographed envelope opening foley (wax crack + rip + paper rustle slide) + celesta reveal chime
  async playEnvelopeOpenChime(reducedMotion = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    const base = ctx.currentTime + 0.01;
    const dest = this.sfxGain;

    // 1. Wax seal crack & molten sizzle right on click
    this.scheduleWaxCrack(ctx, base, dest);

    // 2. Envelope seam ripping as the flap breaks loose & opens
    const ripOffset = reducedMotion ? 0.12 : 0.72;
    this.scheduleEnvelopeRip(ctx, base + ripOffset, dest);

    // 3. Heavyweight cotton card rustling & sliding out of the velvet pocket
    const rustleOffset = reducedMotion ? 0.28 : 1.32;
    this.schedulePaperRustleSlide(ctx, base + rustleOffset, dest);

    // 4. Warm ascending celesta sparkle chime blooming as the card rises
    const chimeOffset = reducedMotion ? 0.22 : 1.38;
    const chord = [C5, E5, G5, A5, 1046.5];
    chord.forEach((freq, idx) => {
      const startTime = base + chimeOffset + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.15, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.05);

      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + 1.1);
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

  private lastScratchMs = 0;

  // Delicate throttled metallic foil scraping sound synced to scratch speed
  playScratchTick(intensity = 0.5) {
    const nowMs = performance.now();
    if (nowMs - this.lastScratchMs < 46) return;
    this.lastScratchMs = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;

    const clamped = Math.max(0.15, Math.min(1, intensity));
    const duration = 0.055;
    const buf = this.createNoiseBuffer(ctx, duration, (i, total, white) => {
      const t = i / total;
      const env = Math.sin(t * Math.PI);
      const grain = Math.random() > 0.7 ? 1.35 : 0.65;
      return white * env * grain;
    });

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2800 + clamped * 2200, ctx.currentTime);
    bp.Q.setValueAtTime(2.6, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.065 + clamped * 0.075, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.sfxGain);
    src.start(ctx.currentTime);
  }

  // Sparkling reveal chord when scratch-off blessing is unveiled
  async playScratchRevealChime() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    const chord = [G5, B4 * 2, D5 * 2, G5 * 2];
    chord.forEach((freq, idx) => {
      const t = ctx.currentTime + idx * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }

  // Soft heavyweight cardstock fold sound when opening or closing the 3D book card
  async playBookFoldRustle(opening = true) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    const base = ctx.currentTime + 0.01;
    this.schedulePaperRustleSlide(ctx, base, this.sfxGain);

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(opening ? E5 : C5, base + 0.16);
    g.gain.setValueAtTime(0.0001, base + 0.16);
    g.gain.linearRampToValueAtTime(0.055, base + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, base + 0.6);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(base + 0.16);
    osc.stop(base + 0.65);
  }

  // Soft adhesive peel tick when grabbing a sticker stamp
  async playStickerPickup() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.055);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Tactile rubber-stamp thump + delicate harmonic pop when dropping a sticker on the card
  async playStickerDrop(countHint = 1) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    // Slight musical pitch variation so rapid stamping feels joyful
    const semitone = [0, 2, 4, 7, 9, 12][Math.abs(countHint) % 6];
    const pitchScale = Math.pow(2, semitone / 12);

    // 1. Warm cushioned stamp thump
    const thump = ctx.createOscillator();
    const thumpG = ctx.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(195, now);
    thump.frequency.exponentialRampToValueAtTime(72, now + 0.075);
    thumpG.gain.setValueAtTime(0.22, now);
    thumpG.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    thump.connect(thumpG);
    thumpG.connect(this.sfxGain);
    thump.start(now);
    thump.stop(now + 0.095);

    // 2. Crisp cardstock tap noise
    const tapBuf = this.createNoiseBuffer(ctx, 0.038, (i, total, white) => {
      const t = i / total;
      return white * Math.pow(1 - t, 3.2);
    });
    const tapSrc = ctx.createBufferSource();
    tapSrc.buffer = tapBuf;
    const tapFilter = ctx.createBiquadFilter();
    tapFilter.type = 'bandpass';
    tapFilter.frequency.setValueAtTime(1650, now);
    tapFilter.Q.setValueAtTime(1.4, now);
    const tapG = ctx.createGain();
    tapG.gain.setValueAtTime(0.16, now);
    tapG.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    tapSrc.connect(tapFilter);
    tapFilter.connect(tapG);
    tapG.connect(this.sfxGain);
    tapSrc.start(now);

    // 3. Sparkling foil chime pop
    const pop = ctx.createOscillator();
    const popG = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(523.25 * pitchScale, now + 0.008);
    pop.frequency.exponentialRampToValueAtTime(783.99 * pitchScale, now + 0.085);
    popG.gain.setValueAtTime(0.0001, now + 0.008);
    popG.gain.linearRampToValueAtTime(0.09, now + 0.018);
    popG.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
    pop.connect(popG);
    popG.connect(this.sfxGain);
    pop.start(now + 0.008);
    pop.stop(now + 0.22);
  }

  // Gentle downward puff tick when removing a sticker stamp
  async playStickerRemove() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.09);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  // Smoothly duck background music box while a personal voice note plays
  setDucked(ducked: boolean) {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const target = ducked
      ? Math.max(this.volume * 0.18, 0.0001)
      : Math.max(this.volume, 0.0001);
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.12);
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
