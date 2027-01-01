import "server-only"
import { errorCode } from "@/lib/error-code"
import { DUE_MAIL_INTERVAL_MS } from "@/modules/email/constants/scheduling"
import { announceWokenThreads, sendDueMails } from "@/modules/email/server"

const timers = globalThis as { relayDueMail?: NodeJS.Timeout }

async function runSafely(name: string, run: () => Promise<void>) {
  try {
    await run()
  } catch (error) {
    console.error(`[timers] ${name} failed`, errorCode(error))
  }
}

async function runDueMail() {
  await Promise.all([
    runSafely("Scheduled mail", sendDueMails),
    runSafely("Woken mail", announceWokenThreads),
  ])
  scheduleDueMail()
}

export function scheduleDueMail() {
  clearTimeout(timers.relayDueMail)
  timers.relayDueMail = setTimeout(runDueMail, DUE_MAIL_INTERVAL_MS)
  timers.relayDueMail.unref()
}
