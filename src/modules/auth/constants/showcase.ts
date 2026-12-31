export const SHOWCASE_VIEW_BOX = "0 118 780 324"

export const SHOWCASE_MARK_TRANSFORM = "translate(230 120) scale(10)"

export const SHOWCASE_MARK_CENTER = { x: 390, y: 280, radius: 140 } as const

export const SHOWCASE_BAND_WIDTH = 37.5

export const SHOWCASE_LABEL_HEIGHT = 34

export const SHOWCASE_STEM = { x: 520, y: 246, width: 700, height: 68 } as const

export const SHOWCASE_QUEUE_DISTANCE = 17

export const SHOWCASE_SOURCES = [
  {
    id: "gmail",
    y: 149,
    band: "M-400 149H178L255 211.75H325",
    route: "M40 149H178L255 211.75H344.5L428 280H780",
    agentDistance: 60.6,
  },
  {
    id: "yahoo",
    y: 348.25,
    band: "M-400 348.25H325",
    route: "M40 348.25H344.5L428 280H780",
    agentDistance: 59.4,
  },
  {
    id: "outlook",
    y: 211.75,
    band: "M-400 211.75H325",
    route: "M40 211.75H344.5L428 280H780",
    agentDistance: 59.4,
  },
  {
    id: "imap",
    y: 411,
    band: "M-400 411H178L255 348.25H325",
    route: "M40 411H178L255 348.25H344.5L428 280H780",
    agentDistance: 60.6,
  },
] as const
