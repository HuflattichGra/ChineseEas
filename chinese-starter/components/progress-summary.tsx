interface ProgressSummaryProps {
  learnedToday: number;
  dailyTarget: number;
  totalLearned: number;
  streak: number;
}

export function ProgressSummary({ learnedToday, dailyTarget, totalLearned, streak }: ProgressSummaryProps) {
  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="surface-card fade-slide-in p-3">
        <p className="text-xs text-[var(--muted)]">Today</p>
        <p className="text-xl font-semibold text-[var(--ink)]">
          {learnedToday}/{dailyTarget}
        </p>
      </div>
      <div className="surface-card fade-slide-in p-3">
        <p className="text-xs text-[var(--muted)]">Total learned</p>
        <p className="text-xl font-semibold text-[var(--ink)]">{totalLearned}</p>
      </div>
      <div className="surface-card fade-slide-in p-3">
        <p className="text-xs text-[var(--muted)]">Streak</p>
        <p className="text-xl font-semibold text-[var(--ink)]">{streak}</p>
      </div>
      <div className="surface-card fade-slide-in p-3">
        <p className="text-xs text-[var(--muted)]">Pace</p>
        <p className="text-xl font-semibold text-[var(--ink)]">Light</p>
      </div>
    </section>
  );
}

