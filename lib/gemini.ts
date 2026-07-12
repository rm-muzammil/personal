// lib/gemini.ts
// 3-key fallback chain — if one key hits rate limit, tries next automatically

export interface Exercise {
  name: string
  sets: number
  reps: string
  notes: string
}

export interface DayPlan {
  day: string
  date: string
  exercises: Exercise[]
  focus: string
}

// Keys loaded from env — never from DB
function getApiKeys(): string[] {
  return [
    process.env.GEMINI_API_KEY_1,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
  ].filter(Boolean) as string[]
}

const MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash-8b',
]

async function callGemini(apiKey: string, model: string, prompt: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8192,
            responseMimeType: 'application/json',
          },
        }),
      }
    )

    // Rate limited — signal caller to try next
    if (res.status === 429) return null
    if (!res.ok) return null

    const data = await res.json()
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? null
  } catch {
    return null
  }
}

async function generateWithFallback(prompt: string): Promise<string> {
  const keys = getApiKeys()
  if (keys.length === 0) throw new Error('No Gemini API keys configured in environment')

  for (const key of keys) {
    for (const model of MODELS) {
      const result = await callGemini(key, model, prompt)
      if (result) return result
    }
  }

  throw new Error('All Gemini API keys and models exhausted — check rate limits')
}

export async function generateWeeklyWorkouts(
  weekDates: { day: string; date: string }[],
  lastWeekEffort: number[],
  lastWeekSetsCompleted: number[]
): Promise<DayPlan[]> {
  const avgEffort =
    lastWeekEffort.length > 0
      ? lastWeekEffort.reduce((a, b) => a + b, 0) / lastWeekEffort.length
      : 3

  const progressNote =
    avgEffort >= 4
      ? 'Last week effort was high (≥4/5) — increase reps or sets for progressive overload.'
      : 'Maintain current volume and focus on form.'

  const prompt = `You are a strength and conditioning coach for a young male athlete (BMI 16.1, severely underweight, building muscle + self-defense fitness). Equipment: bodyweight only. Goal: functional athleticism, hypertrophy, self-defense conditioning (MMA, BJJ, Boxing, Muay Thai).

Training style: combine classic bodyweight strength work with martial arts conditioning — shadow boxing, striking combos, sprawls, hip escapes, neck bridges, core for grappling, kick drills, movement drills.

${progressNote}

Generate exactly ${weekDates.length} workout plans for these training days:
${weekDates.map((d, i) => `${i + 1}. ${d.day} (${d.date})`).join('\n')}

Each workout must have:
- "day": lowercase day name exactly as given above
- "date": YYYY-MM-DD exactly as given above
- "focus": short label e.g. "Push + Boxing", "Legs + Muay Thai", "Pull + BJJ Mobility"
- "exercises": array of exactly 7 exercises, each with "name" (string), "sets" (integer), "reps" (string), "notes" (string, max 10 words)

Return a JSON array of ${weekDates.length} objects. No markdown, no extra text, only the JSON array.`

  const raw = await generateWithFallback(prompt)

  const clean = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()
  const start = clean.indexOf('[')
  const end   = clean.lastIndexOf(']')
  if (start === -1 || end === -1) {
    throw new Error(`No JSON array found in response. Raw: ${clean.slice(0, 200)}`)
  }

  return JSON.parse(clean.slice(start, end + 1)) as DayPlan[]
}

export function getTrainingDaysForWeek(weekStart: string): { day: string; date: string }[] {
  const base = new Date(weekStart + 'T00:00:00')
  const trainingDayOffsets = [
    { day: 'tuesday',   offset: 1 },
    { day: 'wednesday', offset: 2 },
    { day: 'friday',    offset: 4 },
    { day: 'saturday',  offset: 5 },
    { day: 'sunday',    offset: 6 },
  ]
  return trainingDayOffsets.map(({ day, offset }) => {
    const d = new Date(base)
    d.setDate(d.getDate() + offset)
    return { day, date: d.toLocaleDateString('en-CA') }
  })
}

export function getMondayOfWeek(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d.toLocaleDateString('en-CA')
}
