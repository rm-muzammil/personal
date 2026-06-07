import { db } from './db'
import { settings, dailyLog, exerciseLogs } from './schema'
import { eq, desc } from 'drizzle-orm'

export async function pushToSK(date: string): Promise<void> {
  try {
    const [cfg] = await db.select().from(settings).limit(1)
    if (!cfg?.apiKey || !cfg?.skUrl) return

    const [log] = await db.select().from(dailyLog).where(eq(dailyLog.date, date))
    if (!log) return

    // Compute streak
    const recentLogs = await db
      .select()
      .from(dailyLog)
      .orderBy(desc(dailyLog.date))
      .limit(60)

    let streak = 0
    const sorted = recentLogs.sort((a, b) => b.date.localeCompare(a.date))
    for (const entry of sorted) {
      if (entry.totalScore !== null && entry.totalScore > 0) streak++
      else break
    }

    const payload = {
      score: log.totalScore ?? 0,
      label: 'Personal',
      streak,
      todayDone: (log.totalScore ?? 0) > 0,
      updatedAt: new Date().toISOString(),
      details: {
        workoutDone: log.workoutDone,
        allSetsDone: log.allSetsDone,
        effort: log.effortRating,
        calories: log.calories,
        protein: log.protein,
        meals: log.meals,
        sleep: log.sleepHours,
        productiveHours: log.productiveHours,
        socialMediaOk: log.socialMediaOk,
        helpedSomeone: log.helpedSomeone,
        contactedParents: log.contactedParents,
        familyTies: log.familyTies,
      },
    }

    fetch(`${cfg.skUrl}/api/provinces/report`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': cfg.apiKey,
      },
      body: JSON.stringify(payload),
    }).catch(() => {}) // fire-and-forget
  } catch {
    // never block on push failure
  }
}
