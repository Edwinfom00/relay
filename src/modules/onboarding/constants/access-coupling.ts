import type { AccessMethod } from "@/modules/onboarding/constants/mail-access"

export const COUPLING_TEETH = 6

export const COUPLING_FULL_PASSWORD_LENGTH = 16

export const COUPLING_TYPED_TRAVEL = 0.55

export const COUPLING_CHECKING_GAP = 0.2

export const CROSSING_LETTERS_DELAYS_MS = [0, 800, 1600]

export const STAYING_ITEMS = {
  oauth: ["originals", "password", "changes"],
  password: ["originals", "changes"],
} as const satisfies Record<AccessMethod, readonly string[]>

export const COMING_ITEMS = {
  oauth: ["messages", "readOnly", "copy"],
  password: ["messages", "sealed", "copy"],
} as const satisfies Record<AccessMethod, readonly string[]>
