import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { settings } from '@/lib/schema'

export async function GET() {
  const [cfg] = await db.select().from(settings).limit(1)
  if (!cfg) return NextResponse.json({ skUrl: '', apiKey: '', geminiApiKey: '' })
  // Never expose apiKey to client
  return NextResponse.json({ skUrl: cfg.skUrl, hasApiKey: !!cfg.apiKey, hasGeminiKey: !!cfg.geminiApiKey })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const existing = await db.select().from(settings).limit(1)

  if (existing.length > 0) {
    await db.update(settings).set(body)
  } else {
    await db.insert(settings).values(body)
  }

  return NextResponse.json({ ok: true })
}
