interface Props {
  title: string
  icon: string
  score: number
  maxScore: number
  children: React.ReactNode
}

export default function SectionCard({ title, icon, score, maxScore, children }: Props) {
  const pct = (score / maxScore) * 100
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <h2 className="font-semibold text-zinc-100">{title}</h2>
        </div>
        <div className="text-right">
          <span className="text-green-400 font-bold">{Math.round(score)}</span>
          <span className="text-zinc-500 text-sm">/{maxScore}</span>
        </div>
      </div>
      {/* Progress bar */}
      <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-green-500 rounded-full transition-all duration-500"
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  )
}
