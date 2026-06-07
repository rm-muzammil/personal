import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { settings, dailyLog, workoutPlans } from '@/lib/schema'
import { generateWeeklyWorkouts, getTrainingDaysForWeek, getMondayOfWeek } from '@/lib/gemini'
import { todayISO } from '@/lib/scoring'
import { desc, eq, and } from 'drizzle-orm'

export async function POST(_req: NextRequest) {
  try {
    const [cfg] = await db.select().from(settings).limit(1)
    if (!cfg?.geminiApiKey) {
      return NextResponse.json({ error: 'Gemini API key not set' }, { status: 400 })
    }

    const today = todayISO()
    const monday = getMondayOfWeek(today)
    const weekDates = getTrainingDaysForWeek(monday)

    const recentLogs = await db
      .select()
      .from(dailyLog)
      .orderBy(desc(dailyLog.date))
      .limit(14)

    const trainingLogs = recentLogs.filter(
      (l) => !l.isRestDay && l.effortRating && l.effortRating > 0
    )
    const lastWeekEffort = trainingLogs.slice(0, 5).map((l) => l.effortRating ?? 3)
    const lastWeekSets = trainingLogs.slice(0, 5).map((l) => (l.allSetsDone ? 1 : 0))

    const plans = await generateWeeklyWorkouts(
      cfg.geminiApiKey,
      weekDates,
      lastWeekEffort,
      lastWeekSets
    )

    for (const plan of plans) {
      const existing = await db
        .select()
        .from(workoutPlans)
        .where(and(eq(workoutPlans.weekStart, monday), eq(workoutPlans.day, plan.day)))

      if (existing.length > 0) {
        await db
          .update(workoutPlans)
          .set({ plan: { exercises: plan.exercises, focus: plan.focus }, date: plan.date })
          .where(and(eq(workoutPlans.weekStart, monday), eq(workoutPlans.day, plan.day)))
      } else {
        await db.insert(workoutPlans).values({
          weekStart: monday,
          day: plan.day,
          date: plan.date,
          plan: { exercises: plan.exercises, focus: plan.focus },
        })
      }
    }

    return NextResponse.json({ ok: true, plans })
  } catch (err) {
    console.error('Gemini generation error:', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}