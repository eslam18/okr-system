type ProgressBarProps = {
  progress: number;
  tone?: "objective" | "key-result";
};

function toPercent(progress: number) {
  const safeProgress = Number.isFinite(progress) ? progress : 0;
  const bounded = Math.max(0, Math.min(safeProgress, 1));
  return Math.round(bounded * 100);
}

export function ProgressBar({ progress, tone = "objective" }: ProgressBarProps) {
  const percent = toPercent(progress);
  const barColor =
    tone === "objective"
      ? "bg-gradient-to-r from-teal-500 to-emerald-500"
      : "bg-gradient-to-r from-cyan-500 to-sky-500";

  return (
    <div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
        <div
          aria-hidden
          className={`h-full ${barColor} transition-[width] duration-300 ease-out`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1 text-xs font-medium text-slate-600">{percent}% complete</p>
    </div>
  );
}
