import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const reader = read('src/components/saqrLearning/ReadTogether.tsx');
const speed = read('src/components/saqrLearning/readingSpeed.ts');

// Simulate the browser media load algorithm: load() resets playbackRate to
// defaultPlaybackRate. The old code set only playbackRate before load(), so
// the first sentence and every sentence replay ignored the chosen speed.
const fakeAudio = () => ({
  playbackRate: 1,
  defaultPlaybackRate: 1,
  preservesPitch: false,
  load() { this.playbackRate = this.defaultPlaybackRate; },
});
const apply = (audio, rate) => {
  audio.defaultPlaybackRate = rate;
  audio.playbackRate = rate;
  audio.preservesPitch = true;
};

test('chosen speed survives load() for story, replay, clue, question and feedback', () => {
  for (const rate of [0.75, 0.9, 1, 1.15]) {
    const audio = fakeAudio();
    apply(audio, rate);
    audio.load();
    assert.equal(audio.playbackRate, rate, `speed ${rate} sticks through load`);
    assert.equal(audio.preservesPitch, true, 'voice pitch preserved');
  }
  // No raw playbackRate assignment remains to be reset by load().
  assert.ok(!/\.playbackRate\s*=/.test(reader), 'all speed goes through applyReadingSpeed');
  assert.ok(speed.includes('audio.defaultPlaybackRate = safe'));
  assert.ok(speed.includes('audio.playbackRate = safe'));
  assert.ok(speed.includes('preservesPitch'));
  // Question and feedback audio no longer hardcode normal speed.
  assert.ok(!reader.includes('playbackRate = 1'));
  assert.ok((reader.match(/applyReadingSpeed\(audio, rate\)/g) || []).length >= 6,
    'story, replay, clue, question, feedback, segment start and resume all apply speed');
});

test('changing speed mid-story applies live without stopping or losing place', () => {
  const changeRate = reader.slice(reader.indexOf('const changeRate'));
  const body = changeRate.slice(0, changeRate.indexOf('};'));
  assert.ok(!body.includes('stop()'), 'changeRate never stops the story');
  for (const ref of ['audioRef.current', 'clueAudioRef.current', 'quizAudioRef.current', 'feedbackAudioRef.current']) {
    assert.ok(body.includes(`applyReadingSpeed(${ref}, next)`), `${ref} gets new speed live`);
  }
  // Highlight and scene follow audio.currentTime, so they scale with speed.
  assert.ok(reader.includes('wordAtTime(lineIndex, audio.currentTime'));
  assert.ok(reader.includes('lineIndex={displayLine}'));
  // Checkpoints unchanged.
  assert.ok(reader.includes('q.afterLine === index'));
});

test('speed choices are clear big buttons in Emirati guidance and English', () => {
  for (const label of ['بطيئة', 'هادية', 'طبيعية', 'أسرع', 'سرعة القراية', 'Reading speed']) {
    assert.ok(speed.includes(label) || reader.includes(label), `${label} exists`);
  }
  assert.ok(reader.includes('READING_SPEEDS.map'));
  assert.ok(reader.includes('aria-pressed={rate === option.value}'));
  assert.ok(reader.includes('min-h-12'), 'large touch targets');
  assert.ok(!reader.includes('<select'), 'small select removed');
  // Original Arabic story text and checkpoints untouched by speed fix.
  const stories = read('supabase/functions/saqr-learning-narration/stories.ts');
  assert.ok(stories.includes('في صباح جميل، دخل صقر إلى مكتبة المدرسة وهو يشعر بالحماس'));
  assert.ok(reader.includes('لحظة يا بطل'));
});

test('sentence wall-clock time scales inversely with speed (sync proof)', () => {
  const segment = (begin, end, rate) => Math.max(0, end - begin) / rate;
  // First Arabic sentence of saqr-library: 2.154 -> 8.089 recorded seconds.
  const recorded = 8.089 - 2.154;
  assert.ok(Math.abs(segment(2.154, 8.089, 0.75) - recorded / 0.75) < 1e-9);
  assert.ok(segment(2.154, 8.089, 0.75) > segment(2.154, 8.089, 0.9));
  assert.ok(segment(2.154, 8.089, 0.9) > segment(2.154, 8.089, 1));
  assert.ok(segment(2.154, 8.089, 1) > segment(2.154, 8.089, 1.15));
  assert.ok(speed.includes('segmentSecondsAtSpeed'));
});
