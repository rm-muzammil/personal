export const dynamic = 'force-dynamic'
export const revalidate = 0

import { db } from '@/lib/db'
import { dailyLog, workoutPlans } from '@/lib/schema'
import { eq, desc } from 'drizzle-orm'
import { todayISO, isRestDay } from '@/lib/scoring'
import DashboardClient from './DashboardClient'

async function withRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn()
    } catch (err) {
      if (i === attempts) throw err
      await new Promise(r => setTimeout(r, 1000 * i))
    }
  }
  throw new Error('unreachable')
}

export default async function DashboardPage() {
  const today   = todayISO()
  const restDay = isRestDay(today)

  try {
    const [log, history, planResult, allLogs] = await withRetry(() =>
      Promise.all([
        db.select().from(dailyLog).where(eq(dailyLog.date, today)).then(r => r[0] ?? null),
        db.select({ date: dailyLog.date, totalScore: dailyLog.totalScore })
          .from(dailyLog).orderBy(desc(dailyLog.date)).limit(90),
        db.select().from(workoutPlans).where(eq(workoutPlans.date, today)).then(r => r[0] ?? null),
        db.select({ date: dailyLog.date, totalScore: dailyLog.totalScore })
          .from(dailyLog).orderBy(desc(dailyLog.date)).limit(60),
      ])
    )

    let streak = 0
    for (const entry of allLogs) {
      if ((entry.totalScore ?? 0) > 0) streak++
      else break
    }

    return (
      <DashboardClient
        today={today}
        log={log}
        history={history}
        plan={planResult}
        streak={streak}
        isRestDay={restDay}
      />
    )
  } catch {
    // Neon cold start failed after retries — show empty dashboard
    return (
      <DashboardClient
        today={today}
        log={null}
        history={[]}
        plan={null}
        streak={0}
        isRestDay={restDay}
      />
    )
  }
}