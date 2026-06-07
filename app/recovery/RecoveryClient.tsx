'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Toggle from '@/components/Toggle'
import Slider from '@/components/Slider'
import SectionCard from '@/components/SectionCard'

interface Props {
  today: string
  log: Record<string, unknown> | null
}

function computeScore(sleep: number, productive: number, socialOk: boolean) {
  const sleepScore = (Math.min(sleep, 7) / 7) * 10
  const productiveScore = productive >= 6 ? 3 : 0
  const socialScore = socialOk ? 2 : 0
  return sleepScore + productiveScore + socialScore
}

export default function RecoveryClient({ today, log }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  const [sleep, setSleep] = useState((log?.sleepHours as number) ?? 0)
  const [productive, setProductive] = useState((log?.productiveHours as number) ?? 0)
  const [socialOk, setSocialOk] = useState((log?.socialMediaOk as boolean) ?? false)

  const score = computeScore(sleep, productive, socialOk)

  async function save() {
    setSaving(true)
    await fetch('/api/daily-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today, sleepHours: sleep, productiveHours: productive, socialMediaOk: socialOk }),
    })
    setSaving(false)
    router.push('/dashboard')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-100">Recovery</h1>

      <SectionCard title="Recovery" icon="🌙" score={score} maxScore={15}>
        <Slider
          value={sleep}
          onChange={setSleep}
          min={0}
          max={10}
          step={0.5}
          label="Sleep hours"
          pts="up to 10 pts"
          display={`${sleep}h`}
        />
        <div className="text-xs text-zinc-500 px-1">
          Target: 7h · Current: {Math.round((Math.min(sleep, 7) / 7) * 10 * 10) / 10} pts
        </div>

        <Slider
          value={productive}
          onChange={setProductive}
          min={0}
          max={16}
          step={0.5}
          label="Productive hours"
          pts="+3 pts if ≥6h"
          display={`${productive}h`}
        />

        <Toggle value={socialOk} onChange={setSocialOk} label="Social media ≤30 min" pts="+2 pts" />
      </SectionCard>

      <button
        onClick={save}
        disabled={saving}
        className="w-full py-3.5 bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-bold rounded-xl transition-colors"
      >
        {saving ? 'Saving…' : 'Save Recovery'}
      </button>
    </div>
  )
}
