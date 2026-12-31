import type {
  AUTH_ERROR_MESSAGES,
  AUTH_VALIDATION_MESSAGES,
  SOCIAL_PROVIDERS,
} from "@/modules/auth/constants"
import type { MASCOT_MOODS } from "@/modules/auth/constants/mascot"

export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number]

export type MascotMood = (typeof MASCOT_MOODS)[number]

export type AuthErrorMessageKey =
  (typeof AUTH_ERROR_MESSAGES)[keyof typeof AUTH_ERROR_MESSAGES]

export type AuthValidationMessageKey =
  (typeof AUTH_VALIDATION_MESSAGES)[keyof typeof AUTH_VALIDATION_MESSAGES]

export type AuthMessageKey = AuthErrorMessageKey | AuthValidationMessageKey

export type AuthActionResult<TData = undefined> =
  | { ok: true; data: TData }
  | {
      ok: false
      message: AuthErrorMessageKey
      fieldErrors?: Record<string, string[] | undefined>
    }
