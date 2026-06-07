import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { dailyLog } from '@/lib/schema'
import { desc } from 'drizzle-orm'

export async function GET() {
  const logs = await db
    .select()
    .from(dailyLog)
    .orderBy(desc(dailyLog.date))
    .limit(90)

  return NextResponse.json(logs)
}
