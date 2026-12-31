import "server-only"
import { schedules } from "@trigger.dev/sdk"
import { recoverFirstSyncs } from "@/modules/accounts/server"

export const recoverFirstSyncsTask = schedules.task({
  id: "recover-first-syncs",
  cron: "*/5 * * * *",
  maxDuration: 60,
  run: async ({ timestamp }) => ({
    restarted: await recoverFirstSyncs(timestamp),
  }),
})
