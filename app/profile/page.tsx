"use client";

import { AppShell } from "@/components/app-shell";
import { GoogleSignInButton } from "@/components/google-signin-button";
import { ProgressSummary } from "@/components/progress-summary";
import { useAppStore } from "@/store/app-store";

export default function ProfilePage() {
  const authUser = useAppStore((state) => state.authUser);
  const authLoading = useAppStore((state) => state.authLoading);
  const authError = useAppStore((state) => state.authError);
  const progress = useAppStore((state) => state.progress);
  const today = useAppStore((state) => state.today);
  const signInWithGoogle = useAppStore((state) => state.signInWithGoogle);
  const signOutUser = useAppStore((state) => state.signOutUser);

  return (
    <AppShell title="Profile" subtitle="Your progress and account status.">
      <ProgressSummary
        learnedToday={today.completedIds.length}
        dailyTarget={3}
        totalLearned={progress.totalLearnedCount}
        streak={progress.currentStreak}
      />

      <section className="surface-card fade-slide-in p-4">
        <p className="text-sm text-[var(--muted)]">Account</p>
        {authUser ? (
          <div className="mt-2">
            <p className="text-base font-semibold text-[var(--ink)]">{authUser.displayName ?? "Signed in"}</p>
            <p className="text-sm text-[var(--muted)]">{authUser.email ?? "Google account"}</p>
            <button
              type="button"
              onClick={() => {
                void signOutUser();
              }}
              className="btn-secondary mt-3 px-4 py-2 text-sm font-medium"
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            <GoogleSignInButton
              loading={authLoading}
              onClick={() => {
                void signInWithGoogle();
              }}
            />
            <p className="text-xs text-[var(--muted)]">
              You can learn fully without signing in. Sign in when you want cross-device sync.
            </p>
          </div>
        )}

        {authError ? <p className="mt-3 text-xs text-[#8c4f58]">{authError}</p> : null}
      </section>
    </AppShell>
  );
}

