"use client"

import { useEffect, useState } from "react"
import { RESEND_COOLDOWN_SECONDS } from "@/modules/auth/constants"

const ONE_SECOND_MS = 1000

export function useResendCooldown(startsActive: boolean) {
  const [secondsLeft, setSecondsLeft] = useState(
    startsActive ? RESEND_COOLDOWN_SECONDS : 0
  )

  useEffect(() => {
    if (secondsLeft === 0) return
    const timer = setTimeout(
      () => setSecondsLeft(secondsLeft - 1),
      ONE_SECOND_MS
    )
    return () => clearTimeout(timer)
  }, [secondsLeft])

  return {
    secondsLeft,
    startCooldown: () => setSecondsLeft(RESEND_COOLDOWN_SECONDS),
  }
}
