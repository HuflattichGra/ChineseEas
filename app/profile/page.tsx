"use client";

import { AppShell } from "@/components/app-shell";
import { GoogleSignInButton } from "@/components/google-signin-button";
import { copy, uiPrimary, uiSecondary } from "@/lib/copy";
import { useAppStore } from "@/store/app-store";

export default function ProfilePage() {
  const authUser = useAppStore((state) => state.authUser);
  const authLoading = useAppStore((state) => state.authLoading);
  const authError = useAppStore((state) => state.authError);
  const progress = useAppStore((state) => state.progress);
  const signInWithGoogle = useAppStore((state) => state.signInWithGoogle);
  const signOutUser = useAppStore((state) => state.signOutUser);

  const weeklyCompletion = `${Math.min(100, Math.round((progress.weeklyCompletedDates.length / 7) * 100))}%`;

  return (
    <AppShell title={uiPrimary(copy.profile.title)} subtitle={uiPrimary(copy.profile.subtitle)} subtitleSecondary={uiSecondary(copy.profile.subtitle)}>
      <section className="grid grid-cols-3 gap-3">
        <div className="surface-card p-3">
          <p className="text-xs text-[var(--text-tertiary)]">{uiPrimary(copy.profile.totalLearned)}</p>
          <p className="copy-secondary">{uiSecondary(copy.profile.totalLearned)}</p>
          <p className="text-xl font-semibold">{progress.totalLearnedCount}</p>
        </div>
        <div className="surface-card p-3">
          <p className="text-xs text-[var(--text-tertiary)]">{uiPrimary(copy.profile.streak)}</p>
          <p className="copy-secondary">{uiSecondary(copy.profile.streak)}</p>
          <p className="text-xl font-semibold">{progress.currentStreak}</p>
        </div>
        <div className="surface-card p-3">
          <p className="text-xs text-[var(--text-tertiary)]">{uiPrimary(copy.profile.weekly)}</p>
          <p className="copy-secondary">{uiSecondary(copy.profile.weekly)}</p>
          <p className="text-xl font-semibold">{weeklyCompletion}</p>
        </div>
      </section>

      <section className="surface-card p-4">
        <p className="text-sm text-[var(--text-secondary)]">Account</p>
        {authUser ? (
          <div className="mt-2">
            <p className="text-base font-semibold">{authUser.displayName ?? "Signed in"}</p>
            <p className="text-sm text-[var(--text-tertiary)]">{authUser.email ?? "Google account"}</p>
            <button
              type="button"
              onClick={() => {
                void signOutUser();
              }}
              className="btn-secondary mt-3 px-4 py-2 text-sm font-medium"
            >
              {uiPrimary(copy.profile.signOut)}
            </button>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            <p className="text-sm text-[var(--text-secondary)]">{uiPrimary(copy.profile.accountPrompt)}</p>
            <p className="copy-secondary">{uiSecondary(copy.profile.accountPrompt)}</p>
            <GoogleSignInButton
              loading={authLoading}
              onClick={() => {
                void signInWithGoogle();
              }}
            />
          </div>
        )}

        {authError ? <p className="mt-3 text-xs text-[var(--state-danger)]">{authError}</p> : null}
      </section>
    </AppShell>
  );
}
