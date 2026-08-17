type DemoBannerProps = {
  onRetry: () => void
}

export function DemoBanner({ onRetry }: DemoBannerProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/30 bg-amber-400/15 px-4 py-3 text-sm text-amber-50 backdrop-blur-xl">
      <p>
        <span className="font-semibold">Demo mode.</span> Live weather is unavailable, so SkyCast is
        showing seeded Karachi data.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium hover:bg-white/25"
      >
        Try live again
      </button>
    </div>
  )
}
