import "server-only"
import {
  getLastMailChange,
  type MailboxActor,
} from "@/modules/accounts/server"
import { getLastScheduleChange } from "./scheduled-mails"
import { getLastWake } from "./snoozed-threads"

export async function getLastListChange(actor: MailboxActor) {
  return Math.max(
    ...(await Promise.all([
      getLastMailChange(actor),
      getLastWake(actor),
      getLastScheduleChange(actor),
    ]))
  )
}
