export function ScoreDial({ value, label }: { value: number; label: string }) {
  const score = Math.max(0, Math.min(100, value));

  return (
    <div className="flex items-center gap-4">
      <div
        className="grid h-24 w-24 shrink-0 place-items-center rounded-full"
        style={{ background: `conic-gradient(#1d7a6b ${score * 3.6}deg, #e7ebe3 0deg)` }}
      >
        <div className="grid h-[76px] w-[76px] place-items-center rounded-full bg-white">
          <span className="text-2xl font-semibold text-ink">{score}</span>
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold text-ink">{label}</p>
        <p className="mt-1 text-sm text-slate-500">Current MVP sample score</p>
      </div>
    </div>
  );
}
