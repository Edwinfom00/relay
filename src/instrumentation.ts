import { PHASE_PRODUCTION_BUILD } from "next/constants"

export async function register() {
  if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) return
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { scheduleMailChecks } = await import("@/server/timers/mail-checks")
    const { scheduleDueMail } = await import("@/server/timers/due-mail")
    scheduleMailChecks()
    scheduleDueMail()
  }
}
