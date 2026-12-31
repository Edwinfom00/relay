"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getLocale } from "next-intl/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { mailDomain } from "@/lib/mail-domain"
import { requireVerifiedSession } from "@/lib/session"
import { isWorkspaceAddress } from "@/lib/workspace-address"
import type {
  OnboardingActionResult,
  ProviderRecognition,
} from "@/modules/onboarding/@types"
import {
  ONBOARDING_ERROR_MESSAGES,
  ONBOARDING_ROUTES,
  ONBOARDING_VALIDATION_MESSAGES,
} from "@/modules/onboarding/constants/steps"
import {
  chooseProviderSchema,
  mailAddressField,
} from "@/modules/onboarding/validators/choose-provider"
import { chooseWorkspaceSchema } from "@/modules/onboarding/validators/choose-workspace"
import { completeProfileSchema } from "@/modules/onboarding/validators/complete-profile"
import { savePreferences } from "@/modules/preferences/server"
import {
  activateWorkspace,
  checkWorkspaceAddress,
  ensurePersonalWorkspace,
  saveFirstOrganization,
} from "@/modules/workspaces/server"
import { joinWorkspace, type WorkspaceTarget } from "./join-workspace"
import { completeStep, saveMailChoice } from "./progress"
import { recognizeProvider } from "./recognize-provider"
import { requireStep } from "./require-step"

function validationFailure(error: z.ZodError): OnboardingActionResult {
  return {
    ok: false,
    message: ONBOARDING_ERROR_MESSAGES.invalidInput,
    fieldErrors: z.flattenError(error).fieldErrors,
  }
}

export async function completeProfileAction(
  input: unknown
): Promise<OnboardingActionResult> {
  const { user } = await requireVerifiedSession()
  const parsed = completeProfileSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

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

  redirect(ONBOARDING_ROUTES.workspace)
}

export async function chooseWorkspaceAction(
  input: unknown
): Promise<OnboardingActionResult> {
  const { user, session } = await requireStep("workspace")
  const parsed = chooseWorkspaceSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  const { choice, organizationName, address, logo, invitationCode } =
    parsed.data

  async function resolveWorkspace(): Promise<WorkspaceTarget> {
    if (choice === "join") {
      return joinWorkspace({
        userId: user.id,
        email: user.email,
        activeWorkspaceId: session.activeOrganizationId,
        code: invitationCode,
      })
    }
    if (choice === "personal") {
      return { ok: true, workspaceId: await ensurePersonalWorkspace(user.id) }
    }
    const result = await saveFirstOrganization(user.id, {
      name: organizationName,
      slug: address,
      logo,
    })
    return result.status === "saved"
      ? { ok: true, workspaceId: result.workspaceId }
      : {
          ok: false,
          fieldErrors: { address: [ONBOARDING_VALIDATION_MESSAGES.addressTaken] },
        }
  }

  try {
    const target = await resolveWorkspace()
    if (!target.ok) {
      return {
        ok: false,
        message: ONBOARDING_ERROR_MESSAGES.invalidInput,
        fieldErrors: target.fieldErrors,
      }
    }
    await activateWorkspace(session.id, user.id, target.workspaceId)
    await completeStep(user.id, "workspace")
  } catch (error) {
    console.error("[onboarding] Workspace could not be saved", error)
    return { ok: false, message: ONBOARDING_ERROR_MESSAGES.generic }
  }

  redirect(ONBOARDING_ROUTES.provider)
}

export async function checkWorkspaceAddressAction(input: unknown) {
  const { user } = await requireStep("workspace")
  if (typeof input !== "string" || !isWorkspaceAddress(input)) {
    return { isAvailable: false, suggestion: undefined }
  }
  return checkWorkspaceAddress(user.id, input)
}

export async function recognizeProviderAction(
  input: unknown
): Promise<ProviderRecognition> {
  await requireStep("provider")
  const parsed = mailAddressField.safeParse(input)
  if (!parsed.success) return { status: "unknown" }
  return recognizeProvider(mailDomain(parsed.data))
}

export async function chooseProviderAction(
  input: unknown
): Promise<OnboardingActionResult> {
  const { user } = await requireStep("provider")
  const parsed = chooseProviderSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  try {
    await saveMailChoice(user.id, parsed.data)
    await completeStep(user.id, "provider")
  } catch (error) {
    console.error("[onboarding] Mail provider could not be saved", error)
    return { ok: false, message: ONBOARDING_ERROR_MESSAGES.generic }
  }

  redirect(ONBOARDING_ROUTES.index)
}
