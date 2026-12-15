import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const scenes = read('src/components/saqrLearning/StorySceneArt.tsx');
const reader = read('src/components/saqrLearning/ReadTogether.tsx');
const clips = read('src/components/saqrLearning/recordedQuestionClips.ts');
const stories = read('supabase/functions/saqr-learning-narration/stories.ts');
const questions = read('supabase/functions/saqr-learning-narration/questions.ts');
const support = read('src/components/saqrLearning/readingQuestionSupport.ts');
const page = read('pages/SaqrLearningPage.tsx');

const storyIds = ['saqr-library', 'little-tree', 'school-morning', 'friendly-ball', 'rainy-day', 'my-small-project'];

test('Arabic story texts are simple Emirati, English unchanged in shape', () => {
  for (const phrase of [
    'في صباح حلو، دخل صقر مكتبة المدرسة وهو وايد متحمس.',
    'هلا، تبغي تلعب ويّانا؟',
    'ليش تشرق الشمس كل صباح؟',
    'صقر والكتاب اليديد',
    'الكرة والرفيج اليديد',
  ]) assert.ok(stories.includes(phrase), `Emirati line: ${phrase}`);
  // English sentences remain ordinary English.
  assert.ok(stories.includes('On a lovely morning, Saqr entered the school library feeling excited.'));
  // Six stories, ten Arabic and ten English sentences each.
  assert.equal((stories.match(/id: "/g) || []).length, 6);
});

test('questions, choices, hints and explanations are Emirati with same answers', () => {
  for (const phrase of ['وين دخل صقر في الصباح؟', 'ليش كان صقر يقرا الكتاب بهدوء؟', 'عشان يفهم الجمل زين']) {
    assert.ok(questions.includes(phrase), `Emirati question text: ${phrase}`);
  }
  assert.equal((questions.match(/"correctIndex"/g) || []).length, 30, '30 questions keep answers');
  assert.equal((questions.match(/"afterLine"/g) || []).length, 30, 'checkpoints unchanged');
  assert.ok(support.includes('شو فايدة القراية بدون عجلة؟'), 'Emirati hint');
});

test('surrounding UI texts are Emirati too', () => {
  for (const phrase of ['لحظة يا بطل', 'أنا جاهز، شوّفني السؤال', 'عقب هالجملة بيوقف صقر',
    'اسمع الحكاية ويّا صقر', 'وقّف شوي', 'محاولة زينة، جرّب مرة ثانية']) {
    assert.ok(reader.includes(phrase), `Emirati UI: ${phrase}`);
  }
  for (const phrase of ['شو تبغي تسوي اليوم؟', 'هلا والله', 'ما فيه مؤقت']) {
    assert.ok(page.includes(phrase), `Emirati page UI: ${phrase}`);
  }
});

test('Arabic audio matches the Emirati text and is hosted for playback', () => {
  assert.ok(reader.includes('emiratiAudioDriveIds'), 'Arabic narration ids present');
  assert.ok(clips.includes('emiratiQuestionDriveIds'), 'Arabic question ids present');
  assert.ok(reader.includes('drive.google.com/uc?export=download&id='), 'Drive playback url');
  assert.ok(clips.includes('drive.google.com/uc?export=download&id='), 'Drive question url');
  // English keeps its local approved recordings.
  assert.ok(reader.includes("'/audio/saqr-reading/' + encodeURIComponent(id)"));
  assert.ok(!reader.includes('speechSynthesis'), 'no device voice mismatch');
  // Eleven cuts per story (ten sentence starts plus the end) keep the
  // word-by-word highlight aligned with the new narration.
  for (const id of storyIds) {
    const start = reader.indexOf(`"${id}": {`);
    const arBlock = reader.slice(reader.indexOf('"ar": [', start), reader.indexOf('"en": [', start));
    assert.equal((arBlock.match(/^\s+\d+\.\d+,?$/gm) || []).length, 11, `${id} has 11 Arabic cuts`);
  }
});

test('Saqr presence varies by text and he is absent where he has no place', () => {
  assert.ok(scenes.includes('export const saqrPresence'), 'presence map exists');
  for (const pose of ['enter', 'reaching', 'helping', 'reading', 'teacher', 'creative', 'search', 'flag', 'avatar']) {
    assert.ok(scenes.includes(`${pose}: '/`), `pose asset ${pose}`);
  }
  // Stories that are not his are told without him at all.
  for (const id of ['little-tree', 'school-morning', 'friendly-ball']) {
    assert.ok(scenes.includes(`'${id}': [null, null, null, null, null, null, null, null, null, null]`),
      `${id} has no Saqr presence`);
  }
  // His own stories mix presence, absence, poses, sides, sizes and motions.
  const presenceBlock = scenes.slice(scenes.indexOf('export const saqrPresence'), scenes.indexOf('};', scenes.indexOf('export const saqrPresence')));
  assert.ok((presenceBlock.match(/null,/g) || []).length >= 6, 'absent scenes inside his stories');
  for (const motion of ['walk', 'point', 'think', 'draw', 'search', 'celebrate', 'talk', 'read', 'flag']) {
    assert.ok(presenceBlock.includes(`'${motion}'`), `motion ${motion} used`);
  }
  assert.ok(scenes.includes('data-saqr-pose={presence.pose}'), 'pose rendered per scene');
  assert.ok(scenes.includes('{presence && ('), 'absent scenes render no Saqr');
  // Calm settings still stop every motion.
  assert.ok(scenes.includes('prefers-reduced-motion: reduce'));
  assert.ok(reader.includes('const sceneAnimate = !quiet && !reducedMotion'));
});
