// lib/push.ts
// Reads SK credentials from env, not settings DB
// Removed relationship fields

import { db } from './db'
import { dailyLog } from './schema'
import { eq, desc } from 'drizzle-orm'
import { todayISO } from './scoring'

export async function pushToSK(date: string): Promise<void> {
  try {
    const skUrl  = process.env.SK_URL
    const apiKey = process.env.SK_API_KEY
    if (!skUrl || !apiKey) return

    const [log] = await db.select().from(dailyLog).where(eq(dailyLog.date, date))
    if (!log) return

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

    const payload = {
      score:     log.totalScore ?? 0,
      label:     'Personal',
      streak,
      todayDone: (log.totalScore ?? 0) > 0,
      updatedAt: new Date().toISOString(),
      details: {
        workoutDone:     log.workoutDone,
        allSetsDone:     log.allSetsDone,
        effort:          log.effortRating,
        calories:        log.calories,
        protein:         log.protein,
        meals:           log.meals,
        sleep:           log.sleepHours,
        productiveHours: log.productiveHours,
        socialMediaOk:   log.socialMediaOk,
      },
    }

    await fetch(`${skUrl}/api/provinces/report`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey,
      },
      body: JSON.stringify(payload),
    }).catch(() => {})
  } catch {
    // never block on push failure
  }
}