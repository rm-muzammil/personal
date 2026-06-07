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
  helpedSomeone: boolean
  contactedParents: boolean
  familyTies: boolean
}

export function computeScore(d: DailyLogData): number {
  // Training — 40pts
  let trainingScore = 0
  if (d.isRestDay) {
    trainingScore = 20 // auto-20 on rest days
  } else {
    if (d.workoutDone) trainingScore += 20
    if (d.allSetsDone) trainingScore += 10
    trainingScore += (d.effortRating / 5) * 10
  }

  // Nutrition — 35pts
  const calScore = (Math.min(d.calories, 2500) / 2500) * 15
  const proteinScore = (Math.min(d.protein, 120) / 120) * 15
  const mealsScore = d.meals ? 5 : 0
  const nutritionScore = calScore + proteinScore + mealsScore

  // Recovery — 15pts
  const sleepScore = (Math.min(d.sleepHours, 7) / 7) * 10
  const productiveScore = d.productiveHours >= 6 ? 3 : 0
  const socialScore = d.socialMediaOk ? 2 : 0
  const recoveryScore = sleepScore + productiveScore + socialScore

  // Service — 10pts
  const serviceScore =
    (d.helpedSomeone ? 3 : 0) +
    (d.contactedParents ? 4 : 0) +
    (d.familyTies ? 2 : 0)

  const total = trainingScore + nutritionScore + recoveryScore + serviceScore
  return Math.min(100, Math.round(total))
}

export function isRestDay(dateStr: string): boolean {
  const date = new Date(dateStr + 'T00:00:00')
  const day = date.getDay() // 0=Sun, 1=Mon, 4=Thu
  return day === 1 || day === 4 // Monday or Thursday
}

export function todayISO(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' })
}

export function getDayName(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00')
  return date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()
}
