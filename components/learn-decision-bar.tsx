interface LearnDecisionBarProps {
  leftLabel: string;
  leftSecondary?: string;
  rightLabel: string;
  rightSecondary?: string;
  onLeft: () => void;
  onRight: () => void;
}

export function LearnDecisionBar({
  leftLabel,
  leftSecondary,
  rightLabel,
  rightSecondary,
  onLeft,
  onRight,
}: LearnDecisionBarProps) {
  return (
    <section
      className="fixed inset-x-0 bottom-16 z-30 mx-auto grid max-w-3xl grid-cols-2 gap-2 px-4 sm:px-6"
      style={{ paddingBottom: "max(0.25rem, env(safe-area-inset-bottom))" }}
    >
      <button type="button" onClick={onLeft} className="btn-secondary px-4 py-3 text-left">
        <p className="text-sm font-semibold">{leftLabel}</p>
        {leftSecondary ? <p className="copy-secondary">{leftSecondary}</p> : null}
      </button>
      <button type="button" onClick={onRight} className="btn-primary px-4 py-3 text-left">
        <p className="text-sm font-semibold">{rightLabel}</p>
        {rightSecondary ? <p className="text-[11px] text-[color:rgba(239,247,240,0.85)]">{rightSecondary}</p> : null}
      </button>
    </section>
  );
}
