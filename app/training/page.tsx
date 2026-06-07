export const dynamic = 'force-dynamic'
export const revalidate = 0

import { db } from '@/lib/db'
import { workoutPlans, exerciseLogs, dailyLog } from '@/lib/schema'
import { eq } from 'drizzle-orm'
import { todayISO, isRestDay } from '@/lib/scoring'
import TrainingClient from './TrainingClient'

export default async function TrainingPage() {
  const today = todayISO()
  const restDay = isRestDay(today)

  const [plan] = await db.select().from(workoutPlans).where(eq(workoutPlans.date, today))
  const logs = await db.select().from(exerciseLogs).where(eq(exerciseLogs.date, today))
  const [log] = await db.select().from(dailyLog).where(eq(dailyLog.date, today))

  return (
    <TrainingClient
      today={today}
      isRestDay={restDay}
      plan={plan ?? null}
      exerciseLogs={logs}
      dailyLog={log ?? null}
    />
  )
}
