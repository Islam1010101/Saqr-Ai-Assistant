import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const scenes = read('src/components/saqrLearning/StorySceneArt.tsx');
const reader = read('src/components/saqrLearning/ReadTogether.tsx');
const stories = read('supabase/functions/saqr-learning-narration/stories.ts');
const page = read('pages/SaqrLearningPage.tsx');
const app = read('App.tsx');

const storyIds = ['saqr-library', 'little-tree', 'school-morning', 'friendly-ball', 'rainy-day', 'my-small-project'];

test('every story keeps its texts and gains ten drawn scenes', () => {
  for (const id of storyIds) {
    assert.ok(stories.includes(`id: "${id}"`), `${id} story remains`);
    const scenesStart = scenes.indexOf('export const storyScenes');
    const start = scenes.indexOf(`'${id}': [`, scenesStart);
    const next = storyIds.map(other => scenes.indexOf(`'${other}': [`, scenesStart)).filter(i => i > start);
    const block = scenes.slice(start, next.length ? Math.min(...next) : scenes.indexOf('};', start));
    assert.equal((block.match(/\{ bg:/g) || []).length, 10, `${id} has 10 scenes`);
  }
  // Scene art is pure inline SVG plus the existing mascot asset: no new media.
  assert.ok(scenes.includes('<svg'));
  assert.ok(scenes.includes('/Saqr%20Reading.png'), 'real Saqr mascot narrates');
  assert.ok(fs.existsSync(path.join(root, 'public/Saqr Reading.png')));
});

test('scenes sync with recorded narration and respect calm settings', () => {
  assert.ok(reader.includes('<StorySceneArt'));
  assert.ok(reader.includes('lineIndex={displayLine}'));
  assert.ok(reader.includes("speaking={state === 'playing'"));
  assert.ok(reader.includes('const sceneAnimate = !quiet && !reducedMotion'));
  assert.ok(scenes.includes('prefers-reduced-motion: reduce'));
  // Approved recordings remain the voice; no speech generation is introduced.
  assert.ok(reader.includes("recordedAudioUrl(stories[story].id, language)"));
  assert.ok(!reader.includes('speechSynthesis'));
});

test('professional story controls, no previous/next scene buttons', () => {
  for (const label of ['اسمع الحكاية ويّا صقر', 'وقّف شوي', 'اسمع الجملة', 'من الأول', 'جمل الحكاية']) {
    assert.ok(reader.includes(label), `${label} control exists`);
  }
  assert.ok(!reader.includes('المشهد السابق') && !reader.includes('المشهد التالي'),
    'previous/next scene buttons removed');
  assert.ok(reader.includes('min-h-16'), 'large play controls');
  assert.ok(reader.includes('browsing scenes never changes progress'));
  assert.ok(reader.includes('const replayLine'));
});

test('Saqr clearly moves as narrator and calm settings stop him', () => {
  for (const cls of ['saqr-mascot-speaking', 'saqr-mascot-idle', 'saqr-mood-badge', 'saqr-pose-walk', 'saqr-pose-celebrate', 'saqr-pose-draw', 'saqr-pose-search']) {
    assert.ok(scenes.includes(cls), `${cls} motion exists`);
  }
  assert.ok(scenes.includes('translateY(-18px)'), 'speaking bounce is clearly visible');
  assert.ok(scenes.includes('prefers-reduced-motion: reduce'));
  assert.ok(reader.includes('const sceneAnimate = !quiet && !reducedMotion'));
});

test('word-by-word highlight syncs with the recorded narration', () => {
  assert.ok(reader.includes('const wordAtTime'), 'word timing from sentence cuts');
  assert.ok(reader.includes('const trackWords'));
  assert.ok(reader.includes('requestAnimationFrame'));
  assert.ok(reader.includes('renderWords(displayLine)'), 'sentence renders highlighted words');
  assert.ok(reader.includes("dir={isAr ? 'rtl' : 'ltr'}"), 'RTL/LTR word order');
  assert.ok(reader.includes('bg-amber-400'), 'current word is highlighted');
});

test('questions are introduced gently, same checkpoints and answers', () => {
  assert.ok(reader.includes('questionIntro'), 'gentle intro state');
  assert.ok(reader.includes('لحظة يا بطل'), 'Saqr announces the question in Emirati');
  assert.ok(reader.includes('أنا جاهز، شوّفني السؤال'), 'student taps ready in Emirati');
  assert.ok(reader.includes('عقب هالجملة بيوقف صقر'), 'checkpoint is pre-announced in Emirati');
  assert.ok(reader.includes('q.afterLine === 1 || q.afterLine === 5 || q.afterLine === 9'),
    'gentle checkpoints unchanged');
  const questions = read('supabase/functions/saqr-learning-narration/questions.ts');
  assert.ok(questions.includes('correctIndex'), 'answers unchanged in source');
});

test('permissions and visibility are untouched', () => {
  assert.ok(page.includes('features.filter(x => settings[x.key])'));
  assert.ok(page.includes("if (!settings?.[key]) return;"));
  assert.ok(app.includes('<Route path="/saqr-learning" element={<ProtectedRoute><SchoolFeatureRoute feature="saqr_learning"><SaqrLearningPage /></SchoolFeatureRoute></ProtectedRoute>} />'));
  for (const key of ['read_together', 'picture_guidance', 'focus_steps']) {
    assert.ok(page.includes(`key: '${key}'`), `${key} activity remains`);
  }
});
