"use client";

import { copy, uiPrimary, uiSecondary } from "@/lib/copy";

interface GoogleSignInButtonProps {
  onClick: () => void;
  loading?: boolean;
}

export function GoogleSignInButton({ onClick, loading }: GoogleSignInButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="btn-secondary inline-flex items-center justify-center px-4 py-2 text-left disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <span className="text-sm font-semibold">Signing in...</span>
      ) : (
        <span>
          <span className="block text-sm font-semibold">{uiPrimary(copy.profile.signIn)}</span>
          <span className="copy-secondary">{uiSecondary(copy.profile.signIn)}</span>
        </span>
      )}
    </button>
  );
}
