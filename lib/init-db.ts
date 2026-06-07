// Run: npx tsx lib/init-db.ts (after setting DATABASE_URL)
// Or use: pnpm db:push
import { db } from './db'
import { dailyLog, workoutPlans, exerciseLogs, settings } from './schema'

async function main() {
  console.log('DB connected via Drizzle. Run `pnpm db:push` to push schema.')
}

main().catch(console.error)
