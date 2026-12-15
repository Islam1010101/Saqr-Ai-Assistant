// Reading-speed control for the recorded story narration.
//
// Bug this fixes: assigning only `audio.playbackRate` before `audio.load()`
// does not survive — the media load algorithm resets playbackRate to
// defaultPlaybackRate (1), so the first sentence and every "hear the
// sentence" replay always played at normal speed whatever was chosen.
// Setting defaultPlaybackRate as well makes the chosen speed stick through
// load(), and applying it to the live element changes speed mid-sentence
// without touching position, so scene, word highlight (driven by
// audio.currentTime) and question checkpoints stay in sync at any speed.
export const READING_SPEEDS = [
  { value: 0.75, ar: 'بطيئة', en: 'Slow' },
  { value: 0.9, ar: 'هادية', en: 'Gentle' },
  { value: 1, ar: 'طبيعية', en: 'Normal' },
  { value: 1.15, ar: 'أسرع', en: 'Faster' },
] as const;

export const DEFAULT_READING_SPEED = 0.9;

export type SpeedAudio = {
  playbackRate: number;
  defaultPlaybackRate: number;
  preservesPitch?: boolean;
};

export const applyReadingSpeed = (audio: SpeedAudio | null | undefined, rate: number) => {
  if (!audio) return;
  const safe = READING_SPEEDS.some(option => option.value === rate) ? rate : DEFAULT_READING_SPEED;
  audio.defaultPlaybackRate = safe;
  audio.playbackRate = safe;
  // Keep Saqr's voice natural instead of chipmunk/deep at other speeds.
  try { audio.preservesPitch = true; } catch { /* older engines */ }
};

// Wall-clock seconds a recorded sentence segment takes at a given speed;
// used to prove scene/highlight timing scales with the audio itself.
export const segmentSecondsAtSpeed = (begin: number, end: number, rate: number) =>
  Math.max(0, end - begin) / rate;
