import "server-only"
import { z } from "zod"
import type {
  AuthActionResult,
  AuthErrorMessageKey,
} from "@/modules/auth/@types"
import { AUTH_ERROR_MESSAGES } from "@/modules/auth/constants"

const TOO_MANY_REQUESTS = 429

const AUTH_CODE_MESSAGES: Partial<Record<string, AuthErrorMessageKey>> = {
  INVALID_EMAIL_OR_PASSWORD: AUTH_ERROR_MESSAGES.invalidCredentials,
  INVALID_OTP: AUTH_ERROR_MESSAGES.codeInvalid,
  OTP_EXPIRED: AUTH_ERROR_MESSAGES.codeExpired,
  TOO_MANY_ATTEMPTS: AUTH_ERROR_MESSAGES.codeAttemptsExceeded,
  INVALID_TOKEN: AUTH_ERROR_MESSAGES.resetLinkInvalid,
  USER_ALREADY_EXISTS: AUTH_ERROR_MESSAGES.emailTaken,
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: AUTH_ERROR_MESSAGES.emailTaken,
}

const authErrorBodySchema = z.object({ code: z.string() })

export function validationFailure(error: z.ZodError): AuthActionResult<never> {
  return {
    ok: false,
    message: AUTH_ERROR_MESSAGES.invalidInput,
    fieldErrors: z.flattenError(error).fieldErrors,
  }
}

export async function responseFailure(
  response: Response
): Promise<AuthActionResult<never>> {
  if (response.status === TOO_MANY_REQUESTS) {
    return { ok: false, message: AUTH_ERROR_MESSAGES.rateLimited }
  }

  const body = authErrorBodySchema.safeParse(
    await response.json().catch(() => null)
  )
  const code = body.success ? body.data.code : undefined
  const message = code ? AUTH_CODE_MESSAGES[code] : undefined
  if (!message) console.error("[auth] Request failed", response.status, code)
  return { ok: false, message: message ?? AUTH_ERROR_MESSAGES.generic }
}

export function unexpectedFailure(error: unknown): AuthActionResult<never> {
  console.error("[auth] Unexpected failure", error)
  return { ok: false, message: AUTH_ERROR_MESSAGES.generic }
}
