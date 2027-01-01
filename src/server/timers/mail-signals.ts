import "server-only"
import { errorCode } from "@/lib/error-code"
import {
  SIGNAL_REVIEW_DELAY_MS,
  SIGNAL_REVIEW_INTERVAL_MS,
} from "@/modules/email/constants/reply-needs"
import { reviewStoredMail } from "@/modules/email/server"

const timers = globalThis as { relayMailSignals?: NodeJS.Timeout }

async function runMailSignals() {
  try {
    await reviewStoredMail()
  } catch (error) {
    console.error("[timers] Mail signals failed", errorCode(error))
  }
  scheduleMailSignals(SIGNAL_REVIEW_INTERVAL_MS)
}

export function scheduleMailSignals(delayMs = SIGNAL_REVIEW_DELAY_MS) {
  clearTimeout(timers.relayMailSignals)
  timers.relayMailSignals = setTimeout(runMailSignals, delayMs)
  timers.relayMailSignals.unref()
}
