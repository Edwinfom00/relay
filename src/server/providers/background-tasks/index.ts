import "server-only"
import { idempotencyKeys, tasks } from "@trigger.dev/sdk"

export type FirstSyncPayload = {
  mailboxId: string
  syncRunId: string
}

export const FIRST_SYNC_TASK_ID = "first-sync"

export async function startFirstSync(
  payload: FirstSyncPayload,
  requestKey: string
) {
  await tasks.trigger(FIRST_SYNC_TASK_ID, payload, {
    concurrencyKey: payload.mailboxId,
    idempotencyKey: await idempotencyKeys.create(requestKey, {
      scope: "global",
    }),
  })
}
