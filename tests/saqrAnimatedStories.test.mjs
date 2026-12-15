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
    const start = scenes.indexOf(`'${id}': [`);
    const next = storyIds.map(other => scenes.indexOf(`'${other}': [`)).filter(i => i > start);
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

test('large scene controls exist and preview changes no progress', () => {
  for (const label of ['المشهد السابق', 'المشهد التالي', 'اسمع الجملة', 'من الأول']) {
    assert.ok(reader.includes(label), `${label} control remains`);
  }
  assert.ok(reader.includes('min-h-14'));
  assert.ok(reader.includes('browsing scenes never changes progress'));
  assert.ok(reader.includes('const replayLine'));
});

test('permissions and visibility are untouched', () => {
  assert.ok(page.includes('features.filter(x => settings[x.key])'));
  assert.ok(page.includes("if (!settings?.[key]) return;"));
  assert.ok(app.includes('<Route path="/saqr-learning" element={<ProtectedRoute><SchoolFeatureRoute feature="saqr_learning"><SaqrLearningPage /></SchoolFeatureRoute></ProtectedRoute>} />'));
  for (const key of ['read_together', 'picture_guidance', 'focus_steps']) {
    assert.ok(page.includes(`key: '${key}'`), `${key} activity remains`);
  }
});
