import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const page = read('pages/SaqrLearningPage.tsx');
const app = read('App.tsx');

test('all three activities and their access conditions remain', () => {
  for (const key of ['read_together', 'picture_guidance', 'focus_steps']) {
    assert.ok(page.includes(`key: '${key}'`), `${key} activity card remains`);
  }
  // Visibility is still driven by the same per-account feature flags.
  assert.ok(page.includes('features.filter(x => settings[x.key])'));
  assert.ok(page.includes("if (!settings?.[key]) return;"));
  assert.ok(page.includes('getSaqrLearningAccess()'));
  assert.ok(page.includes("isAdmin={viewer === 'admin'}"));
  // Route guard and feature gate are untouched.
  assert.ok(app.includes('<Route path="/saqr-learning" element={<ProtectedRoute><SchoolFeatureRoute feature="saqr_learning"><SaqrLearningPage /></SchoolFeatureRoute></ProtectedRoute>} />'));
  // Both home links remain.
  assert.equal(page.match(/to="\/home"/g).length, 2);
});

test('page is reorganized with accessible structure', () => {
  assert.ok(page.includes('Skip to activities'));
  assert.ok(page.includes('id="saqr-learning-activities"'));
  assert.ok(page.includes('<ol'), 'plain three-step start sequence');
  assert.ok(page.includes('groupAr'), 'activities grouped by purpose');
  assert.ok(page.includes('ابدأ النشاط'), 'explicit start affordance, not color alone');
  assert.ok(page.includes('النشاط الحالي'), 'current activity labelled in text');
  assert.ok(page.includes('activityHeadingRef.current?.focus'), 'focus moves to opened activity');
  assert.ok(page.includes('optionRefs.current[previous]?.focus'), 'focus returns on close');
  assert.ok(page.includes('prefers-reduced-motion:reduce'));
  // The old one-screen squeeze that hid content at short heights is gone.
  assert.ok(!page.includes('saqr-learning-page--overview .saqr-learning-footnote {display:none'));
  assert.ok(!page.includes('height:calc(100dvh - 96px)'));
});

test('activity components keep labelled progress and non-color feedback', () => {
  const picture = read('src/components/saqrLearning/PictureLearning.tsx');
  const steps = read('src/components/saqrLearning/StepByStep.tsx');
  assert.ok(picture.includes("aria-label={isAr ? 'تقدم نشاط الصور'"));
  assert.ok(steps.includes("aria-label={isAr ? 'تقدم المهمة'"));
  assert.ok(picture.includes("'✓ '") && steps.includes("'✓ '"), 'feedback uses symbol plus text');
  assert.ok(picture.includes('aria-live="polite"') && steps.includes('aria-live="polite"'));
});
