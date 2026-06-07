'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Toggle from '@/components/Toggle'
import Slider from '@/components/Slider'
import SectionCard from '@/components/SectionCard'

interface Exercise {
  name: string
  sets: number
  reps: string
  notes: string
}

interface ExerciseLog {
  exerciseName: string
  setsPlanned: number | null
  setsCompleted: number | null
  reps: string | null
  notes: string | null
}

interface Props {
  today: string
  isRestDay: boolean
  plan: Record<string, unknown> | null
  exerciseLogs: ExerciseLog[]
  dailyLog: Record<string, unknown> | null
}

function computeScore(workoutDone: boolean, allSetsDone: boolean, effort: number, isRest: boolean) {
  if (isRest) return 20
  let s = 0
  if (workoutDone) s += 20
  if (allSetsDone) s += 10
  s += (effort / 5) * 10
  return Math.round(s)
}

export default function TrainingClient({ today, isRestDay, plan, exerciseLogs, dailyLog }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [workoutDone, setWorkoutDone] = useState((dailyLog?.workoutDone as boolean) ?? false)
  const [allSetsDone, setAllSetsDone] = useState((dailyLog?.allSetsDone as boolean) ?? false)
  const [effort, setEffort] = useState((dailyLog?.effortRating as number) ?? 3)

  const planData = plan?.plan as { exercises: Exercise[]; focus: string } | null
  const exercises = planData?.exercises ?? []

  const [setLogs, setSetLogs] = useState<Record<string, ExerciseLog>>(() => {
    const map: Record<string, ExerciseLog> = {}
    for (const ex of exerciseLogs) {
      map[ex.exerciseName] = ex
    }
    return map
  })

  const score = computeScore(workoutDone, allSetsDone, effort, isRestDay)

  async function logSet(exerciseName: string, setsCompleted: number, setsPlanned: number) {
    const current = setLogs[exerciseName]
    const updated = {
      exerciseName,
      setsPlanned,
      setsCompleted,
      reps: current?.reps ?? '',
      notes: current?.notes ?? '',
    }
    setSetLogs(prev => ({ ...prev, [exerciseName]: updated }))

    await fetch('/api/workout-plans/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today, ...updated }),
    })
  }

  async function save() {
    setSaving(true)
    await fetch('/api/daily-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: today,
        workoutDone,
        allSetsDone,
        effortRating: effort,
        isRestDay,
      }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    router.push('/dashboard')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Training</h1>
        {isRestDay && (
          <div className="mt-2 inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs px-3 py-1.5 rounded-full">
            🌙 Rest day — fasting. Auto +20 pts.
          </div>
        )}
      </div>

      <SectionCard title="Training" icon="🥊" score={score} maxScore={40}>
        {!isRestDay && (
          <>
            <Toggle value={workoutDone} onChange={setWorkoutDone} label="Workout completed" pts="+20 pts" />
            <Toggle value={allSetsDone} onChange={setAllSetsDone} label="All sets completed" pts="+10 pts" />
            <Slider
              value={effort}
              onChange={setEffort}
              min={1}
              max={5}
              label="Effort rating"
              pts="up to +10 pts"
              display={`${effort}/5`}
            />
          </>
        )}
        {isRestDay && (
          <div className="text-zinc-400 text-sm text-center py-2">
            Rest day — 20 pts automatically awarded. Recover well.
          </div>
        )}
      </SectionCard>

      {/* Workout plan */}
      {planData && !isRestDay && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-zinc-100">Today's Plan</h2>
            <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded-full">{planData.focus}</span>
          </div>

          {exercises.map((ex, i) => {
            const exLog = setLogs[ex.name]
            const done = (exLog?.setsCompleted ?? 0) >= ex.sets

            return (
              <div key={i} className={`bg-zinc-900 border rounded-xl p-4 transition-colors ${done ? 'border-green-500/30' : 'border-zinc-800'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-medium text-zinc-100 text-sm">{ex.name}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{ex.sets} sets × {ex.reps}</div>
                  </div>
                  {done && <span className="text-green-400 text-xs">✓ Done</span>}
                </div>
                {ex.notes && (
                  <div className="text-xs text-zinc-500 bg-zinc-800 rounded-lg px-3 py-2 mb-3">
                    💡 {ex.notes}
                  </div>
                )}
                {/* Set counter */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500 w-16">Sets done:</span>
                  <div className="flex gap-1.5">
                    {Array.from({ length: ex.sets }).map((_, s) => {
                      const completed = (exLog?.setsCompleted ?? 0) > s
                      return (
                        <button
                          key={s}
                          onClick={() => logSet(ex.name, completed ? s : s + 1, ex.sets)}
                          className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                            completed
                              ? 'bg-green-500 text-white'
                              : 'bg-zinc-800 border border-zinc-700 text-zinc-500 hover:border-green-500'
                          }`}
                        >
                          {s + 1}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {!planData && !isRestDay && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center">
          <div className="text-zinc-400 text-sm mb-2">No workout plan generated yet</div>
          <div className="text-xs text-zinc-500">Go to Settings → Generate Weekly Plan</div>
        </div>
      )}

      {/* Save */}
      <button
        onClick={save}
        disabled={saving}
        className="w-full py-3.5 bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-bold rounded-xl transition-colors"
      >
        {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save Training'}
      </button>
    </div>
  )
}
