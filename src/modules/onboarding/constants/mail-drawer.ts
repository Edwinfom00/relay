export type DrawerEnvelopeKind = "provider" | "relay" | "older"

type DrawerLetter = {
  key: number
  kind: DrawerEnvelopeKind
  tilt: number
  offsetPercent: number
  isWideOnly: boolean
}

type DrawerRow = {
  key: "back" | "front"
  letters: DrawerLetter[]
}

const RECENT_PER_ROW = 5

const RECENT_PER_ROW_NARROW = 2

const OLDER_PER_ROW = 2

const OLDER_PER_ROW_NARROW = 1

const BACK_ROW = {
  kinds: ["relay", "provider"],
  rise: -46,
  tilts: [3, -2, 2, -3, 2],
} as const

const FRONT_ROW = {
  kinds: ["provider", "relay"],
  rise: 4,
  tilts: [-2, 2, -1, 3, -2],
} as const

const OFFSETS = [0, 5, 2, 6, 1]

function fileRow(
  { kinds, rise, tilts }: typeof BACK_ROW | typeof FRONT_ROW,
  count: number,
  narrowCount: number,
  isOlder: boolean
) {
  return Array.from(
    { length: count },
    (_, key): DrawerLetter => ({
      key,
      kind: isOlder ? "older" : kinds[key % kinds.length],
      tilt: tilts[key % tilts.length],
      offsetPercent: rise + OFFSETS[key % OFFSETS.length],
      isWideOnly: key >= narrowCount,
    })
  )
}

function fileRows(
  count: number,
  narrowCount: number,
  isOlder: boolean
): DrawerRow[] {
  return [
    { key: "back", letters: fileRow(BACK_ROW, count, narrowCount, isOlder) },
    {
      key: "front",
      letters: fileRow(FRONT_ROW, count, narrowCount, isOlder),
    },
  ]
}

export const RECENT_ROWS = fileRows(
  RECENT_PER_ROW,
  RECENT_PER_ROW_NARROW,
  false
)

export const OLDER_ROWS = fileRows(OLDER_PER_ROW, OLDER_PER_ROW_NARROW, true)

export const LETTER_STEP_MS = 110

export const OLDER_MAIL_CHOICES = ["older", "nothing"] as const
