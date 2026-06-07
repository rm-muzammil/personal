import {
  pgTable,
  text,
  integer,
  real,
  boolean,
  timestamp,
  jsonb,
  serial,
} from 'drizzle-orm/pg-core'

// One row per calendar date (YYYY-MM-DD in PKT)
export const dailyLog = pgTable('daily_log', {
  id: serial('id').primaryKey(),
  date: text('date').notNull().unique(), // 'YYYY-MM-DD'

  // Training
  workoutDone: boolean('workout_done').default(false),
  allSetsDone: boolean('all_sets_done').default(false),
  effortRating: integer('effort_rating').default(0), // 1–5
  isRestDay: boolean('is_rest_day').default(false),

  // Nutrition
  calories: integer('calories').default(0),
  protein: integer('protein').default(0),
  meals: boolean('meals').default(false), // ate 3+ times

  // Recovery
  sleepHours: real('sleep_hours').default(0),
  productiveHours: real('productive_hours').default(0),
  socialMediaOk: boolean('social_media_ok').default(false),

  // Service
  helpedSomeone: boolean('helped_someone').default(false),
  contactedParents: boolean('contacted_parents').default(false),
  familyTies: boolean('family_ties').default(false),
  charityAmount: integer('charity_amount').default(0),
  goodDeeds: integer('good_deeds').default(0),

  // Computed
  totalScore: integer('total_score').default(0),

  updatedAt: timestamp('updated_at').defaultNow(),
})

// AI-generated weekly workout plans
export const workoutPlans = pgTable('workout_plans', {
  id: serial('id').primaryKey(),
  weekStart: text('week_start').notNull(), // Monday YYYY-MM-DD of the week
  day: text('day').notNull(), // 'tuesday' | 'wednesday' | etc.
  date: text('date').notNull(), // specific YYYY-MM-DD
  plan: jsonb('plan').notNull(), // { exercises: [{name, sets, reps, notes}] }
  generatedAt: timestamp('generated_at').defaultNow(),
})

// Per-exercise set logs
export const exerciseLogs = pgTable('exercise_logs', {
  id: serial('id').primaryKey(),
  date: text('date').notNull(),
  exerciseName: text('exercise_name').notNull(),
  setsPlanned: integer('sets_planned').default(0),
  setsCompleted: integer('sets_completed').default(0),
  reps: text('reps').notNull().default(''), // e.g. "10,10,8"
  notes: text('notes').default(''),
})

// App settings (single row)
export const settings = pgTable('settings', {
  id: serial('id').primaryKey(),
  skUrl: text('sk_url').default('https://self-khilafah.vercel.app'),
  apiKey: text('api_key').default(''),
  geminiApiKey: text('gemini_api_key').default(''),
})
