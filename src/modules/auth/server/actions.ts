"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { z } from "zod"
import { auth } from "@/lib/auth"
import type { AuthActionResult } from "@/modules/auth/@types"
import {
  AUTH_API_PATHS,
  AUTH_ERROR_MESSAGES,
  AUTH_ROUTES,
} from "@/modules/auth/constants"
import { signInSchema } from "@/modules/auth/validators/sign-in"
import { signUpSchema } from "@/modules/auth/validators/sign-up"
import { socialSignInSchema } from "@/modules/auth/validators/social-sign-in"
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

  redirect(AUTH_ROUTES.afterSignIn)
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

export async function signOutAction(): Promise<AuthActionResult> {
  try {
    await auth.api.signOut({ headers: await headers() })
  } catch {
    return { ok: false, message: AUTH_ERROR_MESSAGES.signOutFailed }
  }

  redirect(AUTH_ROUTES.signIn)
}
