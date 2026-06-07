import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { settings } from '@/lib/schema'
import { todayISO } from '@/lib/scoring'
import { pushToSK } from '@/lib/push'

export async function POST() {
  try {
    await pushToSK(todayISO())
    return NextResponse.json({ ok: true, message: 'Push sent (fire-and-forget)' })
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 })
  }
}
