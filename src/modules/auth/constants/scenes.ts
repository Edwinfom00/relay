import type { AuthScene } from "@/modules/auth/@types"

export const EMPTY_AUTH_SCENE: AuthScene = {
  address: "",
  code: "",
  notchCount: 0,
  isComplete: false,
}

export const CODE_ROLLER_REST_DIGITS = [4, 8, 2, 9, 1, 5]

export const CODE_ROLLER_DIGITS = [9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]

export const KEY_NOTCH_DEPTHS = [22, 14, 28, 18, 30, 12, 24, 16]

export const KEY_NOTCH_START = 222

export const KEY_NOTCH_GAP = 32

export const KEY_BLADE_EDGE = 206

export const KEY_INSERT_DISTANCE = 340
