"use client";

import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { copy, uiPrimary, uiSecondary } from "@/lib/copy";
import { useAppStore } from "@/store/app-store";

export default function ResultPage() {
  const router = useRouter();
  const resultSnapshot = useAppStore((state) => state.resultSnapshot);
  const progress = useAppStore((state) => state.progress);
  const toggleReminder = useAppStore((state) => state.toggleReminder);
  const startReviewSession = useAppStore((state) => state.startReviewSession);

  return (
    <AppShell title={uiPrimary(copy.result.title)} subtitle={uiPrimary(copy.result.subtitle)} subtitleSecondary={uiSecondary(copy.result.subtitle)}>
      <section className="grid grid-cols-2 gap-3">
        <div className="surface-card p-3">
          <p className="text-xs text-[var(--text-tertiary)]">{uiPrimary(copy.result.learnedNew)}</p>
          <p className="text-xl font-semibold">{resultSnapshot.learnedNew}</p>
        </div>
        <div className="surface-card p-3">
          <p className="text-xs text-[var(--text-tertiary)]">{uiPrimary(copy.result.reviewed)}</p>
          <p className="text-xl font-semibold">{resultSnapshot.reviewed}</p>
        </div>
        <div className="surface-card p-3">
          <p className="text-xs text-[var(--text-tertiary)]">{uiPrimary(copy.result.accuracy)}</p>
          <p className="text-xl font-semibold">{resultSnapshot.accuracy}%</p>
        </div>
        <div className="surface-card p-3">
          <p className="text-xs text-[var(--text-tertiary)]">{uiPrimary(copy.result.streak)}</p>
          <p className="text-xl font-semibold">{resultSnapshot.streak}</p>
        </div>
      </section>

      <section className="surface-card p-4">
        <p className="text-sm text-[var(--text-secondary)]">
          {`${uiPrimary(copy.result.tomorrowDue)}: ${resultSnapshot.tomorrowDue} words`}
        </p>
        <p className="copy-secondary">{uiSecondary(copy.result.tomorrowDue)}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={toggleReminder} className="btn-secondary px-3 py-2 text-sm">
            {`${uiPrimary(copy.result.remindMe)} ${progress.reminderEnabled ? "ON" : "OFF"}`}
          </button>
          <button
            type="button"
            onClick={() => {
              startReviewSession("flashcard", true, 5);
              router.push("/review");
            }}
            className="btn-primary px-3 py-2 text-sm"
          >
            {uiPrimary(copy.result.practiceFive)}
          </button>
        </div>
      </section>
    </AppShell>
  );
}
