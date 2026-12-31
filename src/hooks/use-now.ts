"use client"

import { useMemo, useSyncExternalStore } from "react"

const MINUTE_IN_MS = 60_000

const CHECK_INTERVAL_MS = 1_000

function subscribe(onChange: () => void) {
  const interval = window.setInterval(onChange, CHECK_INTERVAL_MS)
  return () => window.clearInterval(interval)
}

function currentMinute() {
  return Math.floor(Date.now() / MINUTE_IN_MS)
}

function serverMinute() {
  return null
}

export function useNow() {
  const minute = useSyncExternalStore<number | null>(
    subscribe,
    currentMinute,
    serverMinute
  )

  return useMemo(
    () => (minute === null ? null : new Date(minute * MINUTE_IN_MS)),
    [minute]
  )
}
