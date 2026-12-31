"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { after } from "next/server"
import { getLocale } from "next-intl/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { errorCode } from "@/lib/error-code"
import { mailDomain } from "@/lib/mail-domain"
import type { ProviderRecognition } from "@/lib/mail-recognition"
import { requireVerifiedSession } from "@/lib/session"
import { isWorkspaceAddress } from "@/lib/workspace-address"
import { dispatchFirstSync, requestFirstSync } from "@/modules/accounts/server"
import type {
  ImportState,
  OnboardingActionResult,
} from "@/modules/onboarding/@types"
import { OPENABLE_STATUSES } from "@/lib/sorting-line"
import {
  INBOX_ROUTE,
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
import { connectMailServerSchema } from "@/modules/onboarding/validators/connect-mail-server"
import { startImportSchema } from "@/modules/onboarding/validators/start-import"
import { savePreferences } from "@/modules/preferences/server"
import {
  activateWorkspace,
  checkWorkspaceAddress,
  ensurePersonalWorkspace,
  saveFirstOrganization,
} from "@/modules/workspaces/server"
import { connectMailServer } from "./connect-mail-server"
import { getImportState } from "./import-state"
import { joinWorkspace, type WorkspaceTarget } from "./join-workspace"
import { prepareAuthorization } from "./mail-authorization"
import { releaseMailbox, releaseMailboxOutside } from "./mailbox-link"
import {
  completeOnboarding,
  completeStep,
  getMailChoice,
  saveMailChoice,
} from "./progress"
import { recognizeProvider } from "./recognize-provider"
import { requireMailChoice } from "./require-mail-choice"
import { requireConnectedMailbox } from "./require-connected-mailbox"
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
    await releaseMailboxOutside({
      userId: user.id,
      workspaceId: target.workspaceId,
    })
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
  return checkWorkspaceAddress(input, user.id)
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
    const previous = await getMailChoice(user.id)
    const isSameChoice =
      previous?.mailAddress === parsed.data.mailAddress &&
      previous.mailProvider === parsed.data.mailProvider
    if (!isSameChoice) await releaseMailbox(user.id)
    await saveMailChoice(user.id, parsed.data)
    await completeStep(user.id, "provider")
  } catch (error) {
    console.error(
      "[onboarding] Mail provider could not be saved",
      errorCode(error)
    )
    return { ok: false, message: ONBOARDING_ERROR_MESSAGES.generic }
  }

  redirect(ONBOARDING_ROUTES.permission)
}

export async function requestAccessAction(): Promise<OnboardingActionResult> {
  const { choice } = await requireMailChoice()
  const authorizationUrl = await prepareAuthorization(choice)
  if (!authorizationUrl) {
    return {
      ok: false,
      message: ONBOARDING_ERROR_MESSAGES.mailProviderNotReady,
    }
  }

  redirect(authorizationUrl)
}

export async function connectMailServerAction(
  input: unknown
): Promise<OnboardingActionResult> {
  const { actor, choice } = await requireMailChoice()
  const parsed = connectMailServerSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  const result = await connectMailServer(actor, choice, parsed.data)
  if (!result.ok) return result

  redirect(ONBOARDING_ROUTES.permission)
}

export async function startImportAction(
  input: unknown
): Promise<OnboardingActionResult> {
  const { actor, mailboxId } = await requireConnectedMailbox()
  const parsed = startImportSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  try {
    const request = await requestFirstSync(actor, mailboxId, parsed.data)
    if (!request) {
      return { ok: false, message: ONBOARDING_ERROR_MESSAGES.generic }
    }
    await completeStep(actor.userId, "import")
    after(() => dispatchFirstSync(request))
  } catch (error) {
    console.error("[onboarding] Import was not requested", errorCode(error))
    return { ok: false, message: ONBOARDING_ERROR_MESSAGES.generic }
  }

  redirect(ONBOARDING_ROUTES.synchronization)
}

export async function readImportStateAction(): Promise<ImportState | null> {
  return (await getImportState()) ?? null
}

export async function restartImportAction(): Promise<OnboardingActionResult> {
  const { actor, mailboxId, connected } = await requireConnectedMailbox()

  try {
    const request = await requestFirstSync(actor, mailboxId, {
      name: connected.name,
      importsOlderMail: connected.importsOlderMail,
    })
    if (!request) {
      return {
        ok: false,
        message: ONBOARDING_ERROR_MESSAGES.importNotRestarted,
      }
    }
    after(() => dispatchFirstSync(request))
  } catch (error) {
    console.error("[onboarding] Import was not restarted", errorCode(error))
    return { ok: false, message: ONBOARDING_ERROR_MESSAGES.importNotRestarted }
  }

  return { ok: true, data: undefined }
}

export async function openInboxAction(): Promise<OnboardingActionResult> {
  const { user } = await requireStep("synchronization")

  try {
    const importState = await getImportState()
    if (!importState || !OPENABLE_STATUSES.includes(importState.status)) {
      return { ok: false, message: ONBOARDING_ERROR_MESSAGES.inboxNotReady }
    }
    await completeOnboarding(user.id)
  } catch (error) {
    console.error("[onboarding] Inbox was not opened", errorCode(error))
    return { ok: false, message: ONBOARDING_ERROR_MESSAGES.inboxNotReady }
  }

  redirect(INBOX_ROUTE)
}
