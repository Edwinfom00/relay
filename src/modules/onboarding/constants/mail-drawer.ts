type DrawerLetter = {
  key: number
  tilt: number
  sinkPercent: number
}

const RECENT_WEEKS = 13

const OLDER_LETTERS_COUNT = 6

const TILTS = [-3, 2, -1, 4, -2, 1, 3]

const SINKS = [18, 9, 24, 13, 20, 8]

function fileLetters(count: number) {
  return Array.from(
    { length: count },
    (_, key): DrawerLetter => ({
      key,
      tilt: TILTS[key % TILTS.length],
      sinkPercent: SINKS[key % SINKS.length],
    })
  )
}

export const RECENT_LETTERS = fileLetters(RECENT_WEEKS)

export const OLDER_LETTERS = fileLetters(OLDER_LETTERS_COUNT)

export const LETTER_STEP_MS = 60

export const OLDER_MAIL_CHOICES = ["older", "nothing"] as const
