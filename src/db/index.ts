import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import * as schema from "./schemas"

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

pool.on("error", (error) => {
  console.error("[db] Idle connection failed", error.name)
})

export const db = drizzle(pool, { schema })

export type DatabaseTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0]
