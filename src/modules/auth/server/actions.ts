"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { requireSession } from "@/lib/session"
import type { AuthActionResult } from "@/modules/auth/@types"
import {
  AUTH_API_PATHS,
  AUTH_ERROR_MESSAGES,
  AUTH_ROUTES,
  EMAIL_VERIFICATION_PURPOSE,
} from "@/modules/auth/constants"
import { forgotPasswordSchema } from "@/modules/auth/validators/forgot-password"
import { resetPasswordSchema } from "@/modules/auth/validators/reset-password"
import { signInSchema } from "@/modules/auth/validators/sign-in"
import { signUpSchema } from "@/modules/auth/validators/sign-up"
import { socialSignInSchema } from "@/modules/auth/validators/social-sign-in"
import { verifyEmailSchema } from "@/modules/auth/validators/verify-email"
import { postToAuth } from "./auth-request"
import {
  responseFailure,
  unexpectedFailure,
  validationFailure,
} from "./errors"

export async function signInAction(input: unknown): Promise<AuthActionResult> {
  const parsed = signInSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  try {
    const response = await postToAuth(AUTH_API_PATHS.signInEmail, parsed.data)
    if (!response.ok) return await responseFailure(response)
  } catch (error) {
    return unexpectedFailure(error)
  }

  redirect(AUTH_ROUTES.afterSignIn)
}

export async function signUpAction(input: unknown): Promise<AuthActionResult> {
  const parsed = signUpSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  try {
    const response = await postToAuth(AUTH_API_PATHS.signUpEmail, parsed.data)
    if (!response.ok) return await responseFailure(response)
  } catch (error) {
    return unexpectedFailure(error)
  }

  redirect(AUTH_ROUTES.verifyEmail)
}

export async function verifyEmailAction(
  input: unknown
): Promise<AuthActionResult> {
  const { user } = await requireSession()
  const parsed = verifyEmailSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  try {
    const response = await postToAuth(AUTH_API_PATHS.verifyEmail, {
      email: user.email,
      otp: parsed.data.code,
    })
    if (!response.ok) return await responseFailure(response)
    return { ok: true, data: undefined }
  } catch (error) {
    return unexpectedFailure(error)
  }
}

export async function sendVerificationCodeAction(): Promise<AuthActionResult> {
  const { user } = await requireSession()

  try {
    const response = await postToAuth(AUTH_API_PATHS.sendVerificationCode, {
      email: user.email,
      type: EMAIL_VERIFICATION_PURPOSE,
    })
    if (!response.ok) return await responseFailure(response)
    return { ok: true, data: undefined }
  } catch (error) {
    return unexpectedFailure(error)
  }
}

export async function requestPasswordResetAction(
  input: unknown
): Promise<AuthActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  try {
    const response = await postToAuth(AUTH_API_PATHS.requestPasswordReset, {
      email: parsed.data.email,
      redirectTo: AUTH_ROUTES.resetPassword,
    })
    if (!response.ok) return await responseFailure(response)
    return { ok: true, data: undefined }
  } catch (error) {
    return unexpectedFailure(error)
  }
}

export async function resetPasswordAction(
  input: unknown
): Promise<AuthActionResult> {
  const parsed = resetPasswordSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  try {
    const response = await postToAuth(AUTH_API_PATHS.resetPassword, {
      token: parsed.data.token,
      newPassword: parsed.data.password,
    })
    if (!response.ok) return await responseFailure(response)
    return { ok: true, data: undefined }
  } catch (error) {
    return unexpectedFailure(error)
  }
}

export async function socialSignInAction(
  input: unknown
): Promise<AuthActionResult> {
  const parsed = socialSignInSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      message: AUTH_ERROR_MESSAGES.providerInvalid,
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    }
  }

  let authorizationUrl: string | undefined

  try {
    const result = await auth.api.signInSocial({
      body: {
        provider: parsed.data.provider,
        callbackURL: AUTH_ROUTES.afterSignIn,
        errorCallbackURL: AUTH_ROUTES.signIn,
      },
      headers: await headers(),
    })
    authorizationUrl = result.url
  } catch {
    return { ok: false, message: AUTH_ERROR_MESSAGES.socialSignInFailed }
  }

  if (!authorizationUrl) {
    return { ok: false, message: AUTH_ERROR_MESSAGES.socialSignInFailed }
  }

  redirect(authorizationUrl)
}

async function endSession(destination: string): Promise<AuthActionResult> {
  try {
    await auth.api.signOut({ headers: await headers() })
  } catch {
    return { ok: false, message: AUTH_ERROR_MESSAGES.signOutFailed }
  }

  redirect(destination)
}

export async function signOutAction(): Promise<AuthActionResult> {
  return endSession(AUTH_ROUTES.signIn)
}

export async function changeSignUpEmailAction(): Promise<AuthActionResult> {
  return endSession(AUTH_ROUTES.signUp)
}
