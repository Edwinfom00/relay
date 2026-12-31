export const AGENT_STEPS = ["read", "find", "write"] as const

export const AGENT_PHASES = [
  { id: "queue", durationMs: 500 },
  { id: "arrive", durationMs: 1400 },
  { id: "read", durationMs: 1400 },
  { id: "find", durationMs: 1600 },
  { id: "write", durationMs: 2600 },
  { id: "ask", durationMs: 1900 },
  { id: "approved", durationMs: 1000 },
  { id: "depart", durationMs: 1300 },
] as const

export const AGENT_STILL_PHASE = "ask"

export const AGENT_PANEL_QUERY = "(min-width: 64rem)"

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"
