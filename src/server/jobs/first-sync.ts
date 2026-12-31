import "server-only"
import { task, wait } from "@trigger.dev/sdk"
import { CodedError, errorCode } from "@/lib/error-code"
import { failSyncRun } from "@/modules/accounts/server"
import { STALLS_MAX } from "@/modules/email/constants"
import { advanceFirstSync } from "@/modules/email/server"
import {
  FIRST_SYNC_TASK_ID,
  type FirstSyncPayload,
} from "@/server/providers/background-tasks"

export const firstSyncTask = task({
  id: FIRST_SYNC_TASK_ID,
  maxDuration: 14_400,
  concurrency: { perKey: 1 },
  retry: { maxAttempts: 5 },
  run: async ({ syncRunId }: FirstSyncPayload, { ctx }) => {
    let stalls = 0
    let step = await advanceFirstSync(syncRunId, ctx.run.id)
    while (step.status !== "finished") {
      stalls = step.status === "stalled" ? stalls + 1 : 0
      if (step.status === "stalled" && stalls > STALLS_MAX) {
        throw new CodedError(step.reason)
      }
      if (step.pauseMs > 0) await wait.for({ seconds: step.pauseMs / 1_000 })
      step = await advanceFirstSync(syncRunId, ctx.run.id)
    }
  },
  onFailure: async ({ payload, error, ctx }) => {
    await failSyncRun(
      { id: payload.syncRunId, leaseHolder: ctx.run.id },
      errorCode(error)
    )
  },
})
