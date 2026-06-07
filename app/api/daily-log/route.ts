import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { dailyLog } from '@/lib/schema'
import { eq } from 'drizzle-orm'
import { computeScore, isRestDay } from '@/lib/scoring'
import { pushToSK } from '@/lib/push'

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
  const score = computeScore({ ...fields, isRestDay: restDay })

  const existing = await db.select().from(dailyLog).where(eq(dailyLog.date, date))

  if (existing.length > 0) {
    await db
      .update(dailyLog)
      .set({ ...fields, isRestDay: restDay, totalScore: score, updatedAt: new Date() })
      .where(eq(dailyLog.date, date))
  } else {
    await db.insert(dailyLog).values({
      date,
      ...fields,
      isRestDay: restDay,
      totalScore: score,
    })
  }

  // Fire-and-forget push to SK
  pushToSK(date).catch(() => {})

  return NextResponse.json({ ok: true, score })
}
