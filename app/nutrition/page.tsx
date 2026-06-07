export const dynamic = 'force-dynamic'
export const revalidate = 0

import { db } from '@/lib/db'
import { dailyLog } from '@/lib/schema'
import { eq } from 'drizzle-orm'
import { todayISO } from '@/lib/scoring'
import NutritionClient from './NutritionClient'

export default async function NutritionPage() {
  const today = todayISO()
  const [log] = await db.select().from(dailyLog).where(eq(dailyLog.date, today))
  return <NutritionClient today={today} log={log ?? null} />
}
