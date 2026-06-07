export const dynamic = 'force-dynamic'
export const revalidate = 0

import { db } from '@/lib/db'
import { settings } from '@/lib/schema'
import SettingsClient from './SettingsClient'

export default async function SettingsPage() {
  const [cfg] = await db.select().from(settings).limit(1)
  return (
    <SettingsClient
      skUrl={cfg?.skUrl ?? ''}
      hasApiKey={!!cfg?.apiKey}
      hasGeminiKey={!!cfg?.geminiApiKey}
    />
  )
}
