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

test('Arabic story texts are the original ones, English unchanged in shape', () => {
  for (const phrase of [
    'في صباح جميل، دخل صقر إلى مكتبة المدرسة وهو يشعر بالحماس.',
    'صقر والكتاب الجديد',
    'الشجرة الصغيرة',
    'صباح منظم في المدرسة',
  ]) assert.ok(stories.includes(phrase), `original line: ${phrase}`);
  // No Emirati rewrite remains inside the story texts.
  for (const phrase of ['وايد متحمس', 'الكتاب اليديد', 'الشيرة الصغيرة', 'الرفيج اليديد', 'تبغي تلعب ويّانا']) {
    assert.ok(!stories.includes(phrase), `no Emirati story text: ${phrase}`);
  }
  // English sentences remain ordinary English.
  assert.ok(stories.includes('On a lovely morning, Saqr entered the school library feeling excited.'));
  // Six stories, ten Arabic and ten English sentences each.
  assert.equal((stories.match(/id: "/g) || []).length, 6);
});

test('questions, choices, hints and explanations are original with same answers', () => {
  for (const phrase of ['لماذا كان صقر يقرأ الكتاب بهدوء؟', 'ليفهم الجمل جيدًا']) {
    assert.ok(questions.includes(phrase), `original question text: ${phrase}`);
  }
  for (const phrase of ['ليش كان صقر يقرا', 'عشان يفهم الجمل زين', 'وين دخل صقر']) {
    assert.ok(!questions.includes(phrase), `no Emirati question text: ${phrase}`);
  }
  assert.equal((questions.match(/"correctIndex"/g) || []).length, 30, '30 questions keep answers');
  assert.equal((questions.match(/"afterLine"/g) || []).length, 30, 'checkpoints unchanged');
  assert.ok(support.includes('فكّر: ما الفائدة من القراءة دون عجلة؟'), 'original hint');
  assert.ok(!support.includes('شو فايدة القراية'), 'no Emirati hint');
});

test('only the guidance texts are Emirati, not Egyptian', () => {
  for (const phrase of ['لحظة يا بطل', 'أنا جاهز، شوّفني السؤال', 'عقب هالجملة بيوقف صقر',
    'اسمع الحكاية ويّا صقر', 'وقّف شوي', 'محاولة زينة، جرّب مرة ثانية']) {
    assert.ok(reader.includes(phrase), `Emirati guidance: ${phrase}`);
  }
  for (const phrase of ['استنى يا بطل', 'ورّيني السؤال', 'بعد الجملة دي']) {
    assert.ok(!reader.includes(phrase), `no Egyptian guidance: ${phrase}`);
  }
  for (const phrase of ['شو تبغي تسوي اليوم؟', 'هلا والله', 'ما فيه مؤقت']) {
    assert.ok(page.includes(phrase), `Emirati page guidance: ${phrase}`);
  }
});

test('Arabic audio is the original approved recording with original timings', () => {
  assert.ok(!reader.includes('emiratiAudioDriveIds'), 'no Emirati narration ids');
  assert.ok(!clips.includes('emiratiQuestionDriveIds'), 'no Emirati question ids');
  assert.ok(!reader.includes('drive.google.com/uc?export=download'), 'no Drive story audio');
  assert.ok(reader.includes("'/audio/saqr-reading/' + encodeURIComponent(id) + '/' + language + '.mp3'"),
    'original local narration for both languages');
  assert.ok(!reader.includes('speechSynthesis'), 'no device voice mismatch');
  // Ten original Arabic cuts per story keep the word-by-word highlight
  // aligned with the original narration.
  for (const id of storyIds) {
    const start = reader.indexOf(`"${id}": {`);
    const arBlock = reader.slice(reader.indexOf('"ar": [', start), reader.indexOf('"en": [', start));
    assert.equal((arBlock.match(/^\s+\d+\.\d+,?$/gm) || []).length, 10, `${id} has 10 original Arabic cuts`);
  }
  // First story keeps its exact original Arabic timings.
  assert.ok(reader.includes('2.154') && reader.includes('52.941'), 'original saqr-library timings');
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
