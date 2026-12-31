"use client"

import { useEffect, useState } from "react"
import { useMediaQuery } from "@/hooks/use-media-query"
import type { AgentPhase } from "@/modules/auth/@types"
import {
  AGENT_PANEL_QUERY,
  AGENT_PHASES,
  AGENT_STILL_PHASE,
  REDUCED_MOTION_QUERY,
} from "@/modules/auth/constants/agent-run"

type AgentProgress = {
  runCount: number
  phaseIndex: number
}

const FIRST_PROGRESS: AgentProgress = { runCount: 0, phaseIndex: 0 }

function advance({ runCount, phaseIndex }: AgentProgress): AgentProgress {
  const isLastPhase = phaseIndex === AGENT_PHASES.length - 1
  return isLastPhase
    ? { runCount: runCount + 1, phaseIndex: 0 }
    : { runCount, phaseIndex: phaseIndex + 1 }
}

export function useAgentRun() {
  const [progress, setProgress] = useState(FIRST_PROGRESS)
  const [isPaused, setIsPaused] = useState(false)
  const isPanelVisible = useMediaQuery(AGENT_PANEL_QUERY)
  const isStill = useMediaQuery(REDUCED_MOTION_QUERY)
  const isRunning = isPanelVisible && !isStill && !isPaused

  useEffect(() => {
    if (!isRunning) return
    const { durationMs } = AGENT_PHASES[progress.phaseIndex]
    const timer = window.setTimeout(
      () => setProgress((current) => advance(current)),
      durationMs
    )
    return () => window.clearTimeout(timer)
  }, [isRunning, progress])

  const phase: AgentPhase = isStill
    ? AGENT_STILL_PHASE
    : AGENT_PHASES[progress.phaseIndex].id

  return {
    phase,
    runCount: progress.runCount,
    isPaused,
    isStill,
    togglePaused: () => setIsPaused((current) => !current),
  }
}

export function hasReachedPhase(current: AgentPhase, target: AgentPhase) {
  const ids = AGENT_PHASES.map(({ id }) => id)
  return ids.indexOf(current) >= ids.indexOf(target)
}
