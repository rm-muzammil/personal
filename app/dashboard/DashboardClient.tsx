'use client'

import Link from 'next/link'
import ScoreRing from '@/components/ScoreRing'
import ActivityGrid from '@/components/ActivityGrid'

interface Props {
  today: string
  log: Record<string, unknown> | null
  history: { date: string; totalScore: number | null }[]
  plan: Record<string, unknown> | null
  streak: number
  isRestDay: boolean
}

function StatBadge({ label, value, unit }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-center">
      <div className="text-lg font-bold text-zinc-100">
        {value}
        {unit && <span className="text-sm text-zinc-500 ml-0.5">{unit}</span>}
      </div>
      <div className="text-xs text-zinc-500 mt-0.5">{label}</div>
    </div>
  )
}

export default function DashboardClient({ today, log, history, plan, streak, isRestDay }: Props) {
  const score = (log?.totalScore as number) ?? 0
  const calories = (log?.calories as number) ?? 0
  const protein = (log?.protein as number) ?? 0
  const sleep = (log?.sleepHours as number) ?? 0
  const workoutDone = (log?.workoutDone as boolean) ?? false

  const dateLabel = new Date(today + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="text-zinc-500 text-sm">{dateLabel}</div>
        <h1 className="text-2xl font-bold text-zinc-100 mt-0.5">Daily Dashboard</h1>
        {isRestDay && (
          <div className="mt-2 inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs px-3 py-1.5 rounded-full">
            🌙 Rest day · Auto +20 training pts
          </div>
        )}
      </div>

      {/* Score + Streak */}
      <div className="flex items-center gap-6">
        <ScoreRing score={score} size={120} />
        <div className="space-y-2">
          <div>
            <div className="text-3xl font-bold text-zinc-100">{score}<span className="text-zinc-500 text-lg">/100</span></div>
            <div className="text-zinc-500 text-sm">Today's score</div>
          </div>
          <div className="flex items-center gap-1.5 text-orange-400">
            <span>🔥</span>
            <span className="font-bold">{streak}</span>
            <span className="text-zinc-500 text-sm">day streak</span>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatBadge label="Calories" value={calories} unit="kcal" />
        <StatBadge label="Protein" value={protein} unit="g" />
        <StatBadge label="Sleep" value={sleep} unit="h" />
      </div>

      {/* Today's workout preview */}
      {plan && !isRestDay && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">🥊</span>
              <div>
                <div className="text-sm font-semibold text-zinc-100">Today's Workout</div>
                <div className="text-xs text-zinc-500">{(plan.plan as Record<string, unknown>)?.focus as string}</div>
              </div>
            </div>
            {workoutDone && (
              <span className="text-green-400 text-xs bg-green-500/10 px-2 py-1 rounded-full">Done ✓</span>
            )}
          </div>
          <div className="space-y-1.5">
            {((plan.plan as Record<string, unknown>)?.exercises as { name: string }[] ?? []).slice(0, 4).map((ex, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-zinc-400">
                <span className="w-1 h-1 bg-green-500 rounded-full flex-shrink-0" />
                {ex.name}
              </div>
            ))}
          </div>
          <Link href="/training" className="mt-3 block text-center text-xs text-green-400 font-medium">
            Open Training →
          </Link>
        </div>
      )}

      {!plan && !isRestDay && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-center">
          <div className="text-zinc-400 text-sm mb-2">No workout plan for today</div>
          <Link href="/settings" className="text-xs text-green-400">
            Generate this week's plan in Settings →
          </Link>
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { href: '/training', label: 'Log Training', icon: '🥊', color: 'text-red-400' },
          { href: '/nutrition', label: 'Log Nutrition', icon: '🍽️', color: 'text-yellow-400' },
          { href: '/recovery', label: 'Log Recovery', icon: '🌙', color: 'text-blue-400' },
          { href: '/service', label: 'Log Service', icon: '🤲', color: 'text-purple-400' },
        ].map(({ href, label, icon, color }) => (
          <Link
            key={href}
            href={href}
            className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 flex items-center gap-3 transition-colors"
          >
            <span className={`text-xl ${color}`}>{icon}</span>
            <span className="text-sm font-medium text-zinc-300">{label}</span>
          </Link>
        ))}
      </div>

      {/* Activity grid */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-400 mb-3">Activity — Last 90 Days</h2>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
          <ActivityGrid data={history} />
          <div className="flex items-center gap-2 mt-3 justify-end">
            <span className="text-xs text-zinc-600">Less</span>
            {['#27272a', '#dcfce7', '#bbf7d0', '#86efac', '#4ade80'].map(c => (
              <div key={c} className="w-3 h-3 rounded-sm" style={{ backgroundColor: c }} />
            ))}
            <span className="text-xs text-zinc-600">More</span>
          </div>
        </div>
      </div>

      {/* Nutrition targets */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
        <h2 className="text-sm font-semibold text-zinc-400">Daily Targets</h2>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-zinc-400">Calories</span>
            <span className="text-zinc-300">{calories} / 2500 kcal</span>
          </div>
          <div className="h-1.5 bg-zinc-800 rounded-full">
            <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${Math.min(100, (calories / 2500) * 100)}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-zinc-400">Protein</span>
            <span className="text-zinc-300">{protein}g / 120g</span>
          </div>
          <div className="h-1.5 bg-zinc-800 rounded-full">
            <div className="h-full bg-blue-400 rounded-full" style={{ width: `${Math.min(100, (protein / 120) * 100)}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}
