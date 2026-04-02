type ProgressBarProps = {
  progress: number; // 0-100
  className?: string;
};

export function ProgressBar({ progress, className = '' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <div
      className={`h-2 w-full rounded-full bg-slate-700 overflow-hidden ${className}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-all duration-300 ease-out"
        style={{
          width: `${clamped}%`,
          background: 'linear-gradient(90deg, #F59E0B 0%, #FBBF24 50%, #F97316 100%)',
        }}
      />
    </div>
  );
}
