import type { AuthScene } from "@/modules/auth/@types"

export const EMPTY_AUTH_SCENE: AuthScene = {
  address: "",
  code: "",
  notchCount: 0,
  isComplete: false,
}

export const CODE_LETTER_SLOT = { y: 100, size: 54 } as const

export const CODE_LETTER_SLOT_POSITIONS = [83, 143, 203, 303, 363, 423]

export const KEY_NOTCH_DEPTHS = [22, 14, 28, 18, 30, 12, 24, 16]

export const KEY_NOTCH_START = 222

export const KEY_NOTCH_GAP = 32

export const KEY_BLADE_EDGE = 206

export const KEY_INSERT_DISTANCE = 340
