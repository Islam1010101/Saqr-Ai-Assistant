import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../App';
import { useReadingPassport } from '../utils/readingPassport';
import { summarizeStudentProgress } from '../utils/studentProgress';

// Personal progress card shown to the signed-in student on the home page.
// Read/display only: it reuses the existing reading passport (monthly
// challenge goal, finished and saved books) and the library points already
// stored on the student account. It changes no logic, points, or permissions.
const readStudentPoints = (): { isStudent: boolean; points: number | null } => {
  try {
    const isStudent = localStorage.getItem('user_type') === 'student';
    if (!isStudent) return { isStudent: false, points: null };
    const person = JSON.parse(localStorage.getItem('current_user') || '{}');
    const points = Number(person?.points);
    return { isStudent: true, points: Number.isFinite(points) && points >= 0 ? points : null };
  } catch {
    return { isStudent: false, points: null };
  }
};

const StudentProgressCard: React.FC = () => {
  const { locale, dir } = useLanguage();
  const ar = locale === 'ar';
  const { data } = useReadingPassport();
  const account = useMemo(readStudentPoints, []);
  const summary = useMemo(
    () => summarizeStudentProgress({ ...data, points: account.points }),
    [data, account.points],
  );

  if (!account.isStudent) return null;

  const nextStepText = {
    start: ar
      ? 'ابدأ أول تحدي: اختر كتاباً وأضفه إلى قائمة القراءة، وستظهر إنجازاتك هنا كل مرة تدخل.'
      : 'Start your first challenge: pick a book and add it to your reading list, and your progress will show here every visit.',
    'finish-saved': ar
      ? `خطوتك التالية: أكمل كتاباً من قائمة قراءتك، باقي ${summary.remaining} ${summary.remaining === 1 ? 'كتاب' : 'كتب'} على هدف هذا الشهر.`
      : `Your next step: finish a book from your reading list — ${summary.remaining} to go for this month's goal.`,
    'keep-reading': ar
      ? `خطوتك التالية: باقي ${summary.remaining} ${summary.remaining === 1 ? 'كتاب' : 'كتب'} وتكمل هدف قراءة هذا الشهر.`
      : `Your next step: ${summary.remaining} more ${summary.remaining === 1 ? 'book' : 'books'} to complete this month's reading goal.`,
    'goal-complete': ar
      ? 'أكملت هدف قراءة هذا الشهر، أحسنت! جرّب تحدياً جديداً من تحديات صقر.'
      : "You completed this month's reading goal — well done! Try a new Saqr challenge.",
  }[summary.nextStep];

  const scrollToChallenge = () => {
    document.getElementById('monthly-reading-challenge')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const stats: Array<{ label: string; value: string }> = [
    ...(summary.points !== null
      ? [{ label: ar ? 'نقاطي المكتبية' : 'My library points', value: String(summary.points) }]
      : []),
    { label: ar ? 'كتب هذا الشهر' : 'Books this month', value: `${summary.monthlyCount}/${summary.goal}` },
    { label: ar ? 'إجمالي كتب أنهيتها' : 'Books finished overall', value: String(summary.totalCompleted) },
    { label: ar ? 'في قائمة قراءتي' : 'In my reading list', value: String(summary.savedCount) },
  ];

  return (
    <section
      dir={dir}
      aria-labelledby="student-progress-title"
      className="relative mb-4 overflow-hidden rounded-[1.75rem] border-2 border-emerald-300/80 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4 text-slate-900 shadow-xl shadow-emerald-900/10 dark:border-emerald-500/40 dark:from-slate-900 dark:via-emerald-950/60 dark:to-slate-900 dark:text-white sm:p-5"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -top-16 -end-10 h-40 w-40 rounded-full bg-amber-300/25 blur-3xl dark:bg-amber-400/10" />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-2.5 text-white shadow-lg" aria-hidden="true">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinejoin="round" d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4a1 1 0 0 0-1 1c0 2.2 1.8 4 4 4M17 6h3a1 1 0 0 1 1 1c0 2.2-1.8 4-4 4" />
            </svg>
          </span>
          <div className="min-w-0">
            <h3 id="student-progress-title" className="text-base font-black sm:text-lg">
              {ar ? 'تقدمي وإنجازي' : 'My progress & achievements'}
            </h3>
            <p className="mt-0.5 text-xs font-bold text-slate-600 dark:text-slate-300">
              {ar ? 'أثر تحدياتك يظهر هنا كل مرة تدخل' : 'Your challenge progress, every time you visit'}
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-3 py-1.5 text-xs font-black text-amber-900 dark:border-amber-500/50 dark:bg-amber-500/15 dark:text-amber-200">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2.5 14.9 8.6 21.5 9.5 16.7 14.1 17.9 20.7 12 17.5 6.1 20.7 7.3 14.1 2.5 9.5 9.1 8.6Z" />
          </svg>
          {ar ? summary.badge.ar : summary.badge.en}
        </span>
      </div>

      <div className={`relative mt-4 grid grid-cols-2 gap-2.5 ${stats.length > 3 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}>
        {stats.map(stat => (
          <div key={stat.label} className="rounded-2xl border border-emerald-200/80 bg-white/80 px-3 py-2.5 text-center dark:border-emerald-800/70 dark:bg-slate-900/70">
            <strong className="block text-xl font-black tabular-nums text-emerald-700 dark:text-emerald-300">{stat.value}</strong>
            <span className="mt-0.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">{stat.label}</span>
          </div>
        ))}
      </div>

      <div
        role="progressbar"
        aria-label={ar ? 'تقدمي في تحدي القراءة الشهري' : 'My monthly reading challenge progress'}
        aria-valuenow={summary.progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative mt-4 h-2.5 overflow-hidden rounded-full bg-emerald-100 dark:bg-slate-800"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 transition-all duration-700"
          style={{ width: summary.progressPercent + '%' }}
        />
      </div>

      <div className="relative mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-1 text-xs font-bold leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm">
          {nextStepText}
        </p>
        {summary.nextStep === 'goal-complete' ? (
          <Link
            to="/saqr-challenges"
            className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-black text-white shadow-md transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            {ar ? 'تحديات صقر' : 'Saqr challenges'}
          </Link>
        ) : (
          <button
            type="button"
            onClick={scrollToChallenge}
            className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-black text-white shadow-md transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            {ar ? 'أكمل التحدي' : 'Continue the challenge'}
          </button>
        )}
      </div>
    </section>
  );
};

export default StudentProgressCard;
