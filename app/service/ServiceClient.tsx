'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Toggle from '@/components/Toggle'
import NumberInput from '@/components/NumberInput'
import SectionCard from '@/components/SectionCard'

interface Props {
  today: string
  log: Record<string, unknown> | null
}

export default function ServiceClient({ today, log }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  const [helped, setHelped] = useState((log?.helpedSomeone as boolean) ?? false)
  const [parents, setParents] = useState((log?.contactedParents as boolean) ?? false)
  const [family, setFamily] = useState((log?.familyTies as boolean) ?? false)
  const [charity, setCharity] = useState((log?.charityAmount as number) ?? 0)
  const [goodDeeds, setGoodDeeds] = useState((log?.goodDeeds as number) ?? 0)

  const score = (helped ? 3 : 0) + (parents ? 4 : 0) + (family ? 2 : 0)

  async function save() {
    setSaving(true)
    await fetch('/api/daily-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: today,
        helpedSomeone: helped,
        contactedParents: parents,
        familyTies: family,
        charityAmount: charity,
        goodDeeds,
      }),
    })
    setSaving(false)
    router.push('/dashboard')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-100">Service</h1>

      <SectionCard title="Service" icon="🤲" score={score} maxScore={9}>
        <Toggle value={helped} onChange={setHelped} label="Helped someone today" pts="+3 pts" />
        <Toggle value={parents} onChange={setParents} label="Contacted parents" pts="+4 pts" />
        <Toggle value={family} onChange={setFamily} label="Maintained family ties" pts="+2 pts" />
      </SectionCard>

      {/* Tracked only — no score */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
        <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Tracked (no score)</div>
        <NumberInput
          label="Charity given"
          value={charity}
          onChange={setCharity}
          unit="PKR"
          placeholder="0"
          min={0}
        />
        <NumberInput
          label="Good deeds count"
          value={goodDeeds}
          onChange={setGoodDeeds}
          placeholder="0"
          min={0}
        />
      </div>

      <button
        onClick={save}
        disabled={saving}
        className="w-full py-3.5 bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-bold rounded-xl transition-colors"
      >
        {saving ? 'Saving…' : 'Save Service'}
      </button>
    </div>
  )
}
