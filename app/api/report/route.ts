// app/api/report/route.ts
// Province report endpoint — called by SK pull cron
// Secured by PULL_SECRET env var

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { dailyLog } from '@/lib/schema'
import { desc, eq } from 'drizzle-orm'
import { todayISO } from '@/lib/scoring'

export async function GET(req: NextRequest) {
  // Verify pull secret
  const auth = req.headers.get('authorization')
  const secret = process.env.PULL_SECRET
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const today = todayISO()
  const [log] = await db.select().from(dailyLog).where(eq(dailyLog.date, today))

  // Streak
  const recentLogs = await db
    .select({ date: dailyLog.date, totalScore: dailyLog.totalScore })
    .from(dailyLog)
    .orderBy(desc(dailyLog.date))
    .limit(60)

  let streak = 0
  for (const entry of recentLogs) {
    if ((entry.totalScore ?? 0) > 0) streak++
    else break
  }

  return NextResponse.json({
    score:      log?.totalScore ?? 0,
    label:      'Personal',
    streak,
    todayDone:  (log?.totalScore ?? 0) > 0,
    updatedAt:  new Date().toISOString(),
    details: {
      workoutDone:     log?.workoutDone     ?? false,
      allSetsDone:     log?.allSetsDone     ?? false,
      effort:          log?.effortRating    ?? 0,
      calories:        log?.calories        ?? 0,
      protein:         log?.protein         ?? 0,
      meals:           log?.meals           ?? false,
      sleep:           log?.sleepHours      ?? 0,
      productiveHours: log?.productiveHours ?? 0,
      socialMediaOk:   log?.socialMediaOk   ?? false,
    },
  })
}