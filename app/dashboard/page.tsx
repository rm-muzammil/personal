export const dynamic = 'force-dynamic'
export const revalidate = 0

import { db } from '@/lib/db'
import { dailyLog, workoutPlans } from '@/lib/schema'
import { eq, desc } from 'drizzle-orm'
import { todayISO, isRestDay } from '@/lib/scoring'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const today = todayISO()
  const restDay = isRestDay(today)

  const [log] = await db.select().from(dailyLog).where(eq(dailyLog.date, today))

  // Activity grid — last 90 days
  const history = await db
    .select({ date: dailyLog.date, totalScore: dailyLog.totalScore })
    .from(dailyLog)
    .orderBy(desc(dailyLog.date))
    .limit(90)

  // Today's workout plan
  const [plan] = await db
    .select()
    .from(workoutPlans)
    .where(eq(workoutPlans.date, today))

  // Streak
  const allLogs = await db
    .select({ date: dailyLog.date, totalScore: dailyLog.totalScore })
    .from(dailyLog)
    .orderBy(desc(dailyLog.date))
    .limit(60)

  let streak = 0
  for (const entry of allLogs) {
    if ((entry.totalScore ?? 0) > 0) streak++
    else break
  }

  return (
    <DashboardClient
      today={today}
      log={log ?? null}
      history={history}
      plan={plan ?? null}
      streak={streak}
      isRestDay={restDay}
    />
  )
}
