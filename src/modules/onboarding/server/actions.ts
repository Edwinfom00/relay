"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getLocale } from "next-intl/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { requireVerifiedSession } from "@/lib/session"
import type { OnboardingActionResult } from "@/modules/onboarding/@types"
import {
  ONBOARDING_ERROR_MESSAGES,
  ONBOARDING_ROUTES,
} from "@/modules/onboarding/constants/steps"
import { completeProfileSchema } from "@/modules/onboarding/validators/complete-profile"
import { savePreferences } from "@/modules/preferences/server"
import { completeStep } from "./progress"

export async function completeProfileAction(
  input: unknown
): Promise<OnboardingActionResult> {
  const { user } = await requireVerifiedSession()
  const parsed = completeProfileSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      message: ONBOARDING_ERROR_MESSAGES.invalidInput,
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    }
  }

  const { name, timeZone } = parsed.data

  try {
    if (name !== user.name) {
      await auth.api.updateUser({ body: { name }, headers: await headers() })
    }
    await savePreferences(user.id, { locale: await getLocale(), timeZone })
    await completeStep(user.id, "profile")
  } catch (error) {
    console.error("[onboarding] Profile could not be saved", error)
    return { ok: false, message: ONBOARDING_ERROR_MESSAGES.generic }
  }

  redirect(ONBOARDING_ROUTES.index)
}
