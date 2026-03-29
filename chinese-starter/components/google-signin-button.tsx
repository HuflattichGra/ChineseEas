"use client";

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
      className="btn-secondary inline-flex items-center justify-center px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Signing in..." : "Continue with Google"}
    </button>
  );
}

