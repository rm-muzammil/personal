'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import ScoreRing from '@/components/ScoreRing'
import ActivityGrid from '@/components/ActivityGrid'

interface Props {
  today: string
  log: Record<string, unknown> | null
  plan: Record<string, unknown> | null
  streak: number
  isRestDay: boolean
  history: { date: string; totalScore: number | null }[]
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

export default function DashboardClient({
  today, log: initialLog, plan, streak, isRestDay, history
}: Props) {
  const [log, setLog] = useState<Record<string, unknown> | null>(initialLog)

  const fetchLog = useCallback(() => {
    fetch(`/api/daily-log?date=${today}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setLog(data) })
      .catch(() => {}) // silently ignore timeouts
  }, [today])

  useEffect(() => {
    // Only refetch on window focus — no polling interval
    // Avoids hammering Neon free tier with constant requests
    window.addEventListener('focus', fetchLog)
    return () => window.removeEventListener('focus', fetchLog)
  }, [fetchLog])

  const score       = (log?.totalScore as number) ?? 0
  const calories    = (log?.calories as number) ?? 0
  const protein     = (log?.protein as number) ?? 0
  const sleep       = (log?.sleepHours as number) ?? 0
  const workoutDone = (log?.workoutDone as boolean) ?? false

  const planData = plan?.plan as { focus?: string; exercises?: unknown[] } | undefined
  const focus    = planData?.focus

  const dateLabel = new Date(today + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })

  return (
    <div className="space-y-6">
      <div>
        <div className="text-zinc-500 text-sm">{dateLabel}</div>
        <h1 className="text-2xl font-bold text-zinc-100 mt-0.5">Daily Dashboard</h1>
        {isRestDay && (
          <div className="mt-2 inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs px-3 py-1.5 rounded-full">
            🌙 Rest day · Auto +20 training pts
          </div>
        )}
      </div>

      <div className="flex items-center gap-6">
        <ScoreRing score={score} size={120} />
        <div className="space-y-2">
          <div>
            <div className="text-3xl font-bold text-zinc-100">
              {score}<span className="text-zinc-500 text-lg">/100</span>
            </div>
            <div className="text-zinc-500 text-sm">Today's score</div>
          </div>
          <div className="flex items-center gap-1.5 text-orange-400">
            <span>🔥</span>
            <span className="font-bold">{streak}</span>
            <span className="text-zinc-500 text-sm">day streak</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatBadge label="Calories" value={calories} unit="kcal" />
        <StatBadge label="Protein"  value={protein}  unit="g" />
        <StatBadge label="Sleep"    value={sleep}     unit="h" />
      </div>

      {!isRestDay && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-zinc-300">Today's Training</h2>
            <Link href="/training" className="text-xs text-brand-400 hover:text-brand-300">
              Open →
            </Link>
          </div>
          {workoutDone ? (
            <div className="flex items-center gap-2 text-brand-400 text-sm">
              <span>✓</span> Workout completed
            </div>
          ) : focus ? (
            <div className="text-sm text-zinc-400">{focus}</div>
          ) : (
            <div className="text-sm text-zinc-600">
              No plan yet —{' '}
              <Link href="/settings" className="text-brand-400 underline">
                generate in Settings
              </Link>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {[
          { href: '/training',  label: '💪 Training'  },
          { href: '/nutrition', label: '🍽 Nutrition'  },
          { href: '/recovery',  label: '😴 Recovery'   },
          { href: '/settings',  label: '⚙️ Settings'   },
        ].map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-sm text-zinc-300 hover:border-zinc-600 hover:text-zinc-100 transition-colors"
          >
            {label}
          </Link>
        ))}
      </div>

      <div>
        <h2 className="text-sm font-semibold text-zinc-400 mb-3">Activity (90 days)</h2>
        <ActivityGrid data={history} />
      </div>
    </div>
  )
}