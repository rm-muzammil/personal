// lib/scoring.ts
export interface DailyLogData {
  workoutDone: boolean
  allSetsDone: boolean
  effortRating: number
  isRestDay: boolean
  calories: number
  protein: number
  meals: boolean
  sleepHours: number
  productiveHours: number
  socialMediaOk: boolean
}

export function computeScore(d: DailyLogData): number {
  // Training — 40pts
  let trainingScore = 0
  if (d.isRestDay) {
    trainingScore = 20 // rest is the right action
  } else {
    if (d.workoutDone) trainingScore += 20
    if (d.allSetsDone) trainingScore += 10
    trainingScore += (d.effortRating / 5) * 10
  }

  // Nutrition — 35pts
  const calScore     = (Math.min(d.calories, 2500) / 2500) * 15
  const proteinScore = (Math.min(d.protein, 120) / 120) * 15
  const mealsScore   = d.meals ? 5 : 0
  const nutritionScore = calScore + proteinScore + mealsScore

  // Recovery — 25pts (increased from 15 since service removed)
  const sleepScore      = (Math.min(d.sleepHours, 7) / 7) * 15  // up from 10
  const productiveScore = d.productiveHours >= 6 ? 7 : 0          // up from 3
  const socialScore     = d.socialMediaOk ? 3 : 0                 // up from 2
  const recoveryScore   = sleepScore + productiveScore + socialScore

  const total = trainingScore + nutritionScore + recoveryScore
  return Math.min(100, Math.round(total))
}

export function isRestDay(dateStr: string): boolean {
  const date = new Date(dateStr + 'T00:00:00')
  const day = date.getDay()
  return day === 1 || day === 4 // Monday or Thursday
}

export function todayISO(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' })
}

export function getDayName(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00')
  return date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()
}
