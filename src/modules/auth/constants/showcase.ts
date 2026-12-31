export const SHOWCASE_VIEW_BOX = "0 100 780 360"

export const SHOWCASE_MARK_TRANSFORM = "translate(230 120) scale(10)"

export const SHOWCASE_BAND_WIDTH = 37.5

export const SHOWCASE_LABEL_HEIGHT = 34

export const SHOWCASE_STEM = { x: 520, y: 246, width: 280, height: 68 } as const

export const SHOWCASE_LOOP_SECONDS = 10

export const SHOWCASE_SOURCES = [
  {
    id: "gmail",
    envelopeClassName: "fill-[#ea4335]",
    y: 149,
    band: "M-20 149H178L255 211.75H325",
    route: "M40 149H178L255 211.75H344.5L428 280H780",
  },
  {
    id: "outlook",
    envelopeClassName: "fill-[#0072c6]",
    y: 211.75,
    band: "M-20 211.75H325",
    route: "M40 211.75H344.5L428 280H780",
  },
  {
    id: "yahoo",
    envelopeClassName: "fill-[#5f01d1] dark:fill-[#a066ff]",
    y: 348.25,
    band: "M-20 348.25H325",
    route: "M40 348.25H344.5L428 280H780",
  },
  {
    id: "imap",
    envelopeClassName: "fill-foreground",
    y: 411,
    band: "M-20 411H178L255 348.25H325",
    route: "M40 411H178L255 348.25H344.5L428 280H780",
  },
] as const

export const SHOWCASE_LETTERS = [
  { label: "reply", sourceIndex: 0, restDistance: 66 },
  { label: "invoice", sourceIndex: 2, restDistance: 44 },
  { label: "later", sourceIndex: 1, restDistance: 32 },
  { label: "followUp", sourceIndex: 3, restDistance: 14 },
] as const

export const SHOWCASE_LABEL_VISIBLE_FROM = 60
