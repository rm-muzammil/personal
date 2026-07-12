// app/api/workout-plans/generate/route.ts
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { workoutPlans, dailyLog } from '@/lib/schema'
import { generateWeeklyWorkouts, getTrainingDaysForWeek, getMondayOfWeek } from '@/lib/gemini'
import { todayISO } from '@/lib/scoring'
import { gte } from 'drizzle-orm'

export async function POST() {
  const keys = [
    process.env.GEMINI_API_KEY_1,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
  ].filter(Boolean)

  if (keys.length === 0) {
    return NextResponse.json(
      { error: 'No Gemini API keys configured. Add GEMINI_API_KEY_1 to environment variables.' },
      { status: 400 }
    )
  }

  const today     = todayISO()
  const weekStart = getMondayOfWeek(today)
  const weekDates = getTrainingDaysForWeek(weekStart)

  const lastWeekStart = getMondayOfWeek(
    new Date(new Date(weekStart + 'T00:00:00').getTime() - 7 * 86400000)
      .toLocaleDateString('en-CA')
  )
  const lastWeekLogs = await db
    .select({ effortRating: dailyLog.effortRating, allSetsDone: dailyLog.allSetsDone })
    .from(dailyLog)
    .where(gte(dailyLog.date, lastWeekStart))

  const lastWeekEffort       = lastWeekLogs.map(l => l.effortRating ?? 0).filter(Boolean)
  const lastWeekSetsCompleted = lastWeekLogs.map(l => (l.allSetsDone ? 1 : 0))

  try {
    const plans = await generateWeeklyWorkouts(weekDates, lastWeekEffort, lastWeekSetsCompleted)

    for (const dayPlan of plans) {
      await db
        .insert(workoutPlans)
        .values({
          date:      dayPlan.date,
          day:       dayPlan.day,
          weekStart,
          // Store full plan including focus + exercises in the jsonb `plan` column
          plan: { focus: dayPlan.focus, exercises: dayPlan.exercises },
        })
        .onConflictDoUpdate({
          target: workoutPlans.date,
          set: {
            plan: { focus: dayPlan.focus, exercises: dayPlan.exercises },
          },
        })
    }

    return NextResponse.json({ ok: true, generated: plans.length, weekStart })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Generation failed' },
      { status: 500 }
    )
  }
}