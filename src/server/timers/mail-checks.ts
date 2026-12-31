import "server-only"
import { errorCode } from "@/lib/error-code"
import { MAIL_CHECK_INTERVAL_MS } from "@/modules/accounts/constants"
import { checkDueMailboxes } from "@/modules/email/server"

const timers = globalThis as { relayMailChecks?: NodeJS.Timeout }

async function runMailChecks() {
  try {
    await checkDueMailboxes()
  } catch (error) {
    console.error("[timers] Mail checks failed", errorCode(error))
  }
  scheduleMailChecks()
}

export function scheduleMailChecks() {
  clearTimeout(timers.relayMailChecks)
  timers.relayMailChecks = setTimeout(runMailChecks, MAIL_CHECK_INTERVAL_MS)
  timers.relayMailChecks.unref()
}
