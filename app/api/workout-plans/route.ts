import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { workoutPlans, exerciseLogs } from '@/lib/schema'
import { eq, and, desc } from 'drizzle-orm'

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get('date')
  if (!date) return NextResponse.json({ error: 'date required' }, { status: 400 })

  const [plan] = await db
    .select()
    .from(workoutPlans)
    .where(eq(workoutPlans.date, date))

  if (!plan) return NextResponse.json(null)

  // Also fetch any logged sets for today
  const logs = await db
    .select()
    .from(exerciseLogs)
    .where(eq(exerciseLogs.date, date))

  return NextResponse.json({ plan, logs })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { weekStart, day, date, plan } = body

  const existing = await db
    .select()
    .from(workoutPlans)
    .where(and(eq(workoutPlans.weekStart, weekStart), eq(workoutPlans.day, day)))

  if (existing.length > 0) {
    await db
      .update(workoutPlans)
      .set({ plan, date })
      .where(and(eq(workoutPlans.weekStart, weekStart), eq(workoutPlans.day, day)))
  } else {
    await db.insert(workoutPlans).values({ weekStart, day, date, plan })
  }

  return NextResponse.json({ ok: true })
}
