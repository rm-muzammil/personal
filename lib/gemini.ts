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

export async function generateWeeklyWorkouts(
  geminiApiKey: string,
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

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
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

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Gemini API error ${res.status}: ${errText}`)
  }

  const data = await res.json()

  const candidate = data.candidates?.[0]
  if (!candidate) {
    throw new Error(`No candidates returned. Response: ${JSON.stringify(data)}`)
  }

  const raw: string = candidate.content?.parts?.[0]?.text ?? ''
  if (!raw) {
    throw new Error(`Empty text in response. Finish reason: ${candidate.finishReason}`)
  }

  // Strip markdown fences if model ignored responseMimeType
  const clean = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()

  // Extract JSON array — find first '[' and last ']'
  const start = clean.indexOf('[')
  const end = clean.lastIndexOf(']')
  if (start === -1 || end === -1) {
    throw new Error(`No JSON array found in response. Raw: ${clean.slice(0, 200)}`)
  }
  const jsonStr = clean.slice(start, end + 1)

  return JSON.parse(jsonStr) as DayPlan[]
}

export function getTrainingDaysForWeek(weekStart: string): { day: string; date: string }[] {
  const base = new Date(weekStart + 'T00:00:00')
  const trainingDayOffsets: { day: string; offset: number }[] = [
    { day: 'tuesday', offset: 1 },
    { day: 'wednesday', offset: 2 },
    { day: 'friday', offset: 4 },
    { day: 'saturday', offset: 5 },
    { day: 'sunday', offset: 6 },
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