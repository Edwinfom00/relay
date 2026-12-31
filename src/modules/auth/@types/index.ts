import type { AUTH_ERROR_MESSAGES } from "@/modules/auth/constants"

export type AuthErrorMessageKey =
  (typeof AUTH_ERROR_MESSAGES)[keyof typeof AUTH_ERROR_MESSAGES]

export type AuthActionResult<TData = undefined> =
  | { ok: true; data: TData }
  | {
      ok: false
      message: AuthErrorMessageKey
      fieldErrors?: Record<string, string[] | undefined>
    }
