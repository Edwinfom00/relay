export const PASSWORD_STRENGTH_LEVELS = [
  "weak",
  "fair",
  "good",
  "strong",
] as const

export type PasswordStrengthLevel = (typeof PASSWORD_STRENGTH_LEVELS)[number]

const MIN_LENGTH = 8

const LONG_LENGTH = 12

const VERY_LONG_LENGTH = 16

const MIN_UNIQUE_CHARACTERS = 5

const CHARACTER_KINDS = [/\p{Ll}/u, /\p{Lu}/u, /\p{N}/u, /[^\p{L}\p{N}]/u]

const PREDICTABLE_PATTERN = /pass?word|motdepasse|qwerty|azerty|abcdef|12345/i

function isEasyToGuess(password: string) {
  return (
    password.length < MIN_LENGTH ||
    new Set(password).size < MIN_UNIQUE_CHARACTERS ||
    PREDICTABLE_PATTERN.test(password)
  )
}

export function getPasswordStrength(password: string): PasswordStrengthLevel {
  if (isEasyToGuess(password)) return "weak"

  const kinds = CHARACTER_KINDS.filter((kind) => kind.test(password)).length
  const points = [
    password.length >= LONG_LENGTH,
    password.length >= VERY_LONG_LENGTH,
    kinds >= 2,
    kinds >= 3,
  ].filter(Boolean).length

  return PASSWORD_STRENGTH_LEVELS[
    Math.min(points, PASSWORD_STRENGTH_LEVELS.length - 1)
  ]
}
