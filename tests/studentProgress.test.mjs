import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { summarizeStudentProgress, badgeForCompleted } from '../src/utils/studentProgress.ts';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const now = new Date(2026, 11, 14); // 14 Dec 2026

test('monthly count only includes books finished this month', () => {
  const summary = summarizeStudentProgress({
    completed: ['a', 'b', 'c'],
    completedOn: { a: '2026-12-02', b: '2026-11-20', c: '2026-12-10' },
    saved: ['d'],
    goal: 3,
    points: 250,
  }, now);
  assert.equal(summary.monthlyCount, 2);
  assert.equal(summary.totalCompleted, 3);
  assert.equal(summary.savedCount, 1);
  assert.equal(summary.remaining, 1);
  assert.equal(summary.progressPercent, 67);
  assert.equal(summary.points, 250);
  assert.equal(summary.nextStep, 'finish-saved');
});

test('empty passport gives an encouraging start state, never an error', () => {
  const summary = summarizeStudentProgress({ completed: [], completedOn: {}, saved: [], goal: 3 }, now);
  assert.equal(summary.monthlyCount, 0);
  assert.equal(summary.progressPercent, 0);
  assert.equal(summary.points, null);
  assert.equal(summary.badge.key, 'journey-start');
  assert.equal(summary.nextStep, 'start');
});

test('goal completion and badge milestones derive from finished books only', () => {
  const completed = Array.from({ length: 10 }, (_, i) => 'book-' + i);
  const completedOn = Object.fromEntries(completed.slice(0, 3).map(key => [key, '2026-12-05']));
  const summary = summarizeStudentProgress({ completed, completedOn, saved: [], goal: 3, points: -5 }, now);
  assert.equal(summary.remaining, 0);
  assert.equal(summary.progressPercent, 100);
  assert.equal(summary.nextStep, 'goal-complete');
  assert.equal(summary.badge.key, 'reading-star');
  assert.equal(summary.points, null, 'invalid points are hidden, not displayed');
  assert.equal(badgeForCompleted(0).key, 'journey-start');
  assert.equal(badgeForCompleted(1).key, 'rising-reader');
  assert.equal(badgeForCompleted(5).key, 'active-reader');
  assert.equal(badgeForCompleted(20).key, 'saqr-reading-hero');
});

test('card is display-only, student-gated, and mounted above the monthly challenge', () => {
  const card = read('src/components/StudentProgressCard.tsx');
  assert.ok(card.includes("localStorage.getItem('user_type') === 'student'"));
  assert.ok(card.includes('if (!account.isStudent) return null'));
  assert.ok(card.includes('useReadingPassport'));
  assert.ok(!card.includes('supabase'), 'no new database access');
  assert.ok(!/\.update\(|\.insert\(|setItem/.test(card), 'no writes of any kind');
  assert.ok(card.includes('dark:'), 'dark-mode styling present');
  const home = read('pages/HomePage.tsx');
  assert.ok(home.indexOf('<StudentProgressCard />') < home.indexOf('<HomeReadingHub variant="challenge" />'));
});
