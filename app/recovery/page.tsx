export const dynamic = 'force-dynamic'
export const revalidate = 0

import { db } from '@/lib/db'
import { dailyLog } from '@/lib/schema'
import { eq } from 'drizzle-orm'
import { todayISO } from '@/lib/scoring'
import RecoveryClient from './RecoveryClient'

export default async function RecoveryPage() {
  const today = todayISO()
  const [log] = await db.select().from(dailyLog).where(eq(dailyLog.date, today))
  return <RecoveryClient today={today} log={log ?? null} />
}
