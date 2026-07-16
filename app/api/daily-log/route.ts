// app/api/daily-log/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { dailyLog } from '@/lib/schema'
import { eq } from 'drizzle-orm'
import { computeScore, isRestDay } from '@/lib/scoring'
import { pushToSK } from '@/lib/push'

import { waitUntil } from "@vercel/functions"

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get('date')
  if (!date) return NextResponse.json({ error: 'date required' }, { status: 400 })
  const [log] = await db.select().from(dailyLog).where(eq(dailyLog.date, date))
  return NextResponse.json(log ?? null)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { date, ...fields } = body
  if (!date) return NextResponse.json({ error: 'date required' }, { status: 400 })

  const restDay = isRestDay(date)

  // ── Merge with existing log so partial saves don't wipe other sections ──
  const [existing] = await db.select().from(dailyLog).where(eq(dailyLog.date, date))

  const merged = Object.assign(
    {
      workoutDone:      false,
      allSetsDone:      false,
      effortRating:     0,
      calories:         0,
      protein:          0,
      meals:            false,
      sleepHours:       0,
      productiveHours:  0,
      socialMediaOk:    false,
    },
    existing ?? {},
    fields,
    { isRestDay: restDay },
  )

  const score = computeScore({
    workoutDone:     merged.workoutDone,
    allSetsDone:     merged.allSetsDone,
    effortRating:    merged.effortRating,
    isRestDay:       restDay,
    calories:        merged.calories,
    protein:         merged.protein,
    meals:           merged.meals,
    sleepHours:      merged.sleepHours,
    productiveHours: merged.productiveHours,
    socialMediaOk:   merged.socialMediaOk,
  })

  if (existing) {
    await db
      .update(dailyLog)
      .set({ ...fields, isRestDay: restDay, totalScore: score, updatedAt: new Date() })
      .where(eq(dailyLog.date, date))
  } else {
    await db.insert(dailyLog).values({
      ...merged,
      date,
      totalScore: score,
    })
  }

  waitUntil(pushToSK(date))


  return NextResponse.json({ ok: true, score })
}