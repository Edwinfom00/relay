"use client"

import { useEffect, useState } from "react"
import { useMediaQuery } from "@/hooks/use-media-query"

const GAZE_STOPS = [0, -7, -7, 0, 7, 7]

const GAZE_INTERVAL_MS = 750

export function useWanderingGaze(isActive: boolean) {
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
  const isWandering = isActive && !prefersReducedMotion
  const [stop, setStop] = useState(0)

  useEffect(() => {
    if (!isWandering) return
    const interval = window.setInterval(
      () => setStop((current) => (current + 1) % GAZE_STOPS.length),
      GAZE_INTERVAL_MS
    )
    return () => window.clearInterval(interval)
  }, [isWandering])

  return isWandering ? GAZE_STOPS[stop] : 0
}
