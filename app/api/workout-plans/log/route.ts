import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { exerciseLogs } from '@/lib/schema'
import { eq, and } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { date, exerciseName, setsPlanned, setsCompleted, reps, notes } = body

  const existing = await db
    .select()
    .from(exerciseLogs)
    .where(and(eq(exerciseLogs.date, date), eq(exerciseLogs.exerciseName, exerciseName)))

  if (existing.length > 0) {
    await db
      .update(exerciseLogs)
      .set({ setsPlanned, setsCompleted, reps, notes })
      .where(and(eq(exerciseLogs.date, date), eq(exerciseLogs.exerciseName, exerciseName)))
  } else {
    await db.insert(exerciseLogs).values({ date, exerciseName, setsPlanned, setsCompleted, reps, notes })
  }

  return NextResponse.json({ ok: true })
}
