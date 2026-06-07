interface DayData {
  date: string
  totalScore: number | null
}

interface Props {
  data: DayData[]
}

function getColor(score: number | null): string {
  if (!score || score === 0) return '#27272a'
  if (score >= 80) return '#4ade80'
  if (score >= 60) return '#86efac'
  if (score >= 40) return '#bbf7d0'
  return '#dcfce7'
}

export default function ActivityGrid({ data }: Props) {
  // Build last 90 days
  const today = new Date()
  const days: string[] = []
  for (let i = 89; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    days.push(d.toLocaleDateString('en-CA'))
  }

  const scoreMap = new Map(data.map(d => [d.date, d.totalScore]))

  // Group into weeks (columns)
  const weeks: string[][] = []
  let week: string[] = []
  for (const day of days) {
    week.push(day)
    if (week.length === 7) {
      weeks.push(week)
      week = []
    }
  }
  if (week.length > 0) weeks.push(week)

  return (
    <div className="flex gap-1 overflow-x-auto pb-1">
      {weeks.map((w, wi) => (
        <div key={wi} className="flex flex-col gap-1">
          {w.map(day => {
            const score = scoreMap.get(day) ?? null
            const isToday = day === today.toLocaleDateString('en-CA')
            return (
              <div
                key={day}
                title={`${day}: ${score ?? 0}%`}
                className={`w-3 h-3 rounded-sm ${isToday ? 'ring-1 ring-green-400' : ''}`}
                style={{ backgroundColor: getColor(score) }}
              />
            )
          })}
        </div>
      ))}
    </div>
  )
}
