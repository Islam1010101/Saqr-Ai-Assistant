// Display-only summary of a student's existing challenge/reading data.
// It never awards points or badges in any system of record: the badge below is
// a presentation milestone derived from books the student already finished
// (reading passport) and the library points already stored on their account.
export type StudentProgressInput = {
  completed: string[];
  completedOn: Record<string, string>;
  saved: string[];
  goal: number;
  points?: number | null;
};

export type StudentBadge = { key: string; ar: string; en: string };
export type StudentNextStep = 'start' | 'finish-saved' | 'keep-reading' | 'goal-complete';

export type StudentProgressSummary = {
  monthlyCount: number;
  totalCompleted: number;
  savedCount: number;
  goal: number;
  remaining: number;
  progressPercent: number;
  points: number | null;
  badge: StudentBadge;
  nextStep: StudentNextStep;
};

const BADGES: Array<{ min: number; badge: StudentBadge }> = [
  { min: 20, badge: { key: 'saqr-reading-hero', ar: 'بطل صقر للقراءة', en: 'Saqr Reading Hero' } },
  { min: 10, badge: { key: 'reading-star', ar: 'نجم القراءة', en: 'Reading Star' } },
  { min: 5, badge: { key: 'active-reader', ar: 'قارئ نشيط', en: 'Active Reader' } },
  { min: 1, badge: { key: 'rising-reader', ar: 'قارئ صاعد', en: 'Rising Reader' } },
  { min: 0, badge: { key: 'journey-start', ar: 'بداية الرحلة', en: 'Journey Start' } },
];

export const badgeForCompleted = (totalCompleted: number): StudentBadge =>
  (BADGES.find(entry => totalCompleted >= entry.min) || BADGES[BADGES.length - 1]).badge;

export const summarizeStudentProgress = (
  input: StudentProgressInput,
  now: Date = new Date(),
): StudentProgressSummary => {
  const completed = Array.isArray(input.completed) ? input.completed : [];
  const saved = Array.isArray(input.saved) ? input.saved : [];
  const completedOn = input.completedOn && typeof input.completedOn === 'object' ? input.completedOn : {};
  const goal = Math.max(1, Math.min(20, Math.round(Number(input.goal) || 3)));
  const monthKey = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
  const monthlyCount = completed.filter(key => String(completedOn[key] || '').startsWith(monthKey)).length;
  const totalCompleted = completed.length;
  const savedCount = saved.length;
  const remaining = Math.max(0, goal - monthlyCount);
  const progressPercent = Math.min(100, Math.round((monthlyCount / goal) * 100));
  const rawPoints = Number(input.points);
  const points = input.points === null || input.points === undefined || !Number.isFinite(rawPoints) || rawPoints < 0
    ? null
    : Math.floor(rawPoints);
  const nextStep: StudentNextStep = remaining === 0
    ? 'goal-complete'
    : savedCount > 0
      ? 'finish-saved'
      : totalCompleted === 0
        ? 'start'
        : 'keep-reading';
  return {
    monthlyCount,
    totalCompleted,
    savedCount,
    goal,
    remaining,
    progressPercent,
    points,
    badge: badgeForCompleted(totalCompleted),
    nextStep,
  };
};
