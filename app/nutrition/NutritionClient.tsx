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

function computeNutritionScore(calories: number, protein: number, meals: boolean) {
  const calScore = (Math.min(calories, 2500) / 2500) * 15
  const proteinScore = (Math.min(protein, 120) / 120) * 15
  const mealsScore = meals ? 5 : 0
  return calScore + proteinScore + mealsScore
}

export default function NutritionClient({ today, log }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  const [calories, setCalories] = useState((log?.calories as number) ?? 0)
  const [protein, setProtein] = useState((log?.protein as number) ?? 0)
  const [meals, setMeals] = useState((log?.meals as boolean) ?? false)

  const score = computeNutritionScore(calories, protein, meals)

  async function save() {
    setSaving(true)
    await fetch('/api/daily-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today, calories, protein, meals }),
    })
    setSaving(false)
    router.push('/dashboard')
  }

  const calPct = Math.min(100, (calories / 2500) * 100)
  const proteinPct = Math.min(100, (protein / 120) * 100)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-100">Nutrition</h1>

      <SectionCard title="Nutrition" icon="🍽️" score={score} maxScore={35}>
        <NumberInput
          label="Calories"
          pts="up to 15 pts"
          value={calories}
          onChange={setCalories}
          unit="kcal"
          placeholder="0"
          min={0}
          max={9999}
          step={50}
        />

        {/* Visual progress */}
        <div className="px-1 space-y-1">
          <div className="flex justify-between text-xs text-zinc-500">
            <span>Target: 2500 kcal</span>
            <span className={calPct >= 100 ? 'text-green-400' : ''}>{Math.round(calPct)}%</span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full">
            <div
              className={`h-full rounded-full transition-all ${calPct >= 100 ? 'bg-green-500' : 'bg-yellow-400'}`}
              style={{ width: `${calPct}%` }}
            />
          </div>
        </div>

        <NumberInput
          label="Protein"
          pts="up to 15 pts"
          value={protein}
          onChange={setProtein}
          unit="g"
          placeholder="0"
          min={0}
          max={500}
        />

        <div className="px-1 space-y-1">
          <div className="flex justify-between text-xs text-zinc-500">
            <span>Target: 120g protein</span>
            <span className={proteinPct >= 100 ? 'text-green-400' : ''}>{Math.round(proteinPct)}%</span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full">
            <div
              className={`h-full rounded-full transition-all ${proteinPct >= 100 ? 'bg-green-500' : 'bg-blue-400'}`}
              style={{ width: `${proteinPct}%` }}
            />
          </div>
        </div>

        <Toggle value={meals} onChange={setMeals} label="Ate 3+ meals today" pts="+5 pts" />
      </SectionCard>

      {/* Tips */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
        <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">High-Calorie Tips (Bulking)</h3>
        <div className="space-y-2 text-sm text-zinc-400">
          <div>🥚 4 eggs = ~280 kcal, 24g protein</div>
          <div>🍌 Banana + PB = ~300 kcal, 8g protein</div>
          <div>🍚 1 cup rice + chicken = ~450 kcal, 30g protein</div>
          <div>🥛 Full-fat milk 500ml = ~330 kcal, 17g protein</div>
          <div>🌰 30g almonds = ~170 kcal, 6g protein</div>
        </div>
      </div>

      <button
        onClick={save}
        disabled={saving}
        className="w-full py-3.5 bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-bold rounded-xl transition-colors"
      >
        {saving ? 'Saving…' : 'Save Nutrition'}
      </button>
    </div>
  )
}
