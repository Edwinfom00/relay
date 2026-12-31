import "server-only"
import { task } from "@trigger.dev/sdk"
import { sql } from "drizzle-orm"
import { db } from "@/db"
import { canSealSecrets } from "@/modules/accounts/server"

export const systemCheckTask = task({
  id: "system-check",
  maxDuration: 60,
  run: async () => {
    await db.execute(sql`select 1`)
    return { database: true, credentialEncryption: canSealSecrets() }
  },
})
