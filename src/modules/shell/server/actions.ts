"use server"

import { getLocale } from "next-intl/server"
import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { errorCode } from "@/lib/error-code"
import { isPasswordProvider } from "@/lib/mail-access"
import { mailDomain } from "@/lib/mail-domain"
import type { ProviderRecognition } from "@/lib/mail-recognition"
import { MAIL_SECTION_ROUTES } from "@/lib/mail-sections"
import { requireVerifiedSession } from "@/lib/session"
import type { ImportState } from "@/lib/sorting-line"
import { isWorkspaceAddress } from "@/lib/workspace-address"
import { setupUrl } from "@/lib/workspace-setup"
import { getLastMailChange } from "@/modules/accounts/server"
import {
  removePushSubscription,
  savePushSubscription,
} from "@/modules/notifications/server"
import {
  completeOnboarding,
  getImportState,
  recognizeProvider,
} from "@/modules/onboarding/server"
import type {
  ShellActionResult,
  ShellErrorMessageKey,
} from "@/modules/shell/@types"
import {
  SHELL_ERROR_MESSAGES,
  SHELL_VALIDATION_MESSAGES,
} from "@/modules/shell/constants"
import {
  connectMailboxSchema,
  mailAddressField,
} from "@/modules/shell/validators/connect-mailbox"
import { createWorkspaceSchema } from "@/modules/shell/validators/create-workspace"
import { joinWorkspaceSchema } from "@/modules/shell/validators/join-workspace"
import { saveNotificationsSchema } from "@/modules/shell/validators/save-notifications"
import { switchWorkspaceSchema } from "@/modules/shell/validators/switch-workspace"
import {
  activateWorkspace,
  checkWorkspaceAddress,
  createOrganization,
  getActiveWorkspace,
} from "@/modules/workspaces/server"
import { isPushEndpoint } from "@/server/providers/web-push"
import { connectPasswordMailbox, requestMailboxAccess } from "./connect-mailbox"
import { joinWithCode } from "./join-workspace"

function validationFailure(
  error: z.ZodError,
  message: ShellErrorMessageKey = SHELL_ERROR_MESSAGES.invalidInput
) {
  return {
    ok: false as const,
    message,
    fieldErrors: z.flattenError(error).fieldErrors,
  }
}

export async function readSyncStateAction(): Promise<ImportState | null> {
  return (await getImportState()) ?? null
}

export async function readLastMailChangeAction(): Promise<number> {
  const { user, session } = await requireVerifiedSession()
  const workspace = await getActiveWorkspace(
    user.id,
    session.activeOrganizationId
  )
  if (!workspace) return 0
  return getLastMailChange({ userId: user.id, workspaceId: workspace.id })
}

export async function saveNotificationsAction(
  input: unknown
): Promise<ShellActionResult> {
  const { user, session } = await requireVerifiedSession()
  const parsed = saveNotificationsSchema.safeParse(input)
  if (!parsed.success) {
    return validationFailure(
      parsed.error,
      SHELL_ERROR_MESSAGES.notificationsFailed
    )
  }
  if (!isPushEndpoint(parsed.data.endpoint)) {
    return { ok: false, message: SHELL_ERROR_MESSAGES.notificationsFailed }
  }

  try {
    await savePushSubscription(
      { sessionId: session.id, userId: user.id, locale: await getLocale() },
      parsed.data
    )
  } catch (error) {
    console.error("[shell] Notifications were not saved", errorCode(error))
    return { ok: false, message: SHELL_ERROR_MESSAGES.notificationsFailed }
  }
  return { ok: true, data: undefined }
}

export async function removeNotificationsAction(): Promise<ShellActionResult> {
  const { session } = await requireVerifiedSession()
  try {
    await removePushSubscription(session.id)
  } catch (error) {
    console.error("[shell] Notifications were not removed", errorCode(error))
    return { ok: false, message: SHELL_ERROR_MESSAGES.notificationsFailed }
  }
  return { ok: true, data: undefined }
}

export async function switchWorkspaceAction(
  input: unknown
): Promise<ShellActionResult> {
  const { user, session } = await requireVerifiedSession()
  const parsed = switchWorkspaceSchema.safeParse(input)
  if (!parsed.success) {
    return validationFailure(parsed.error, SHELL_ERROR_MESSAGES.switchFailed)
  }

  try {
    const workspace = await getActiveWorkspace(
      user.id,
      parsed.data.workspaceId
    )
    if (!workspace) {
      return { ok: false, message: SHELL_ERROR_MESSAGES.switchFailed }
    }
    await activateWorkspace(session.id, user.id, workspace.id)
  } catch (error) {
    console.error("[shell] Workspace was not switched", errorCode(error))
    return { ok: false, message: SHELL_ERROR_MESSAGES.switchFailed }
  }

  refresh()
  return { ok: true, data: undefined }
}

export async function checkNewWorkspaceAddressAction(input: unknown) {
  await requireVerifiedSession()
  if (typeof input !== "string" || !isWorkspaceAddress(input)) {
    return { isAvailable: false, suggestion: undefined }
  }
  return checkWorkspaceAddress(input)
}

export async function createWorkspaceAction(
  input: unknown
): Promise<ShellActionResult> {
  const { user, session } = await requireVerifiedSession()
  const parsed = createWorkspaceSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  const { name, address, logo, connectsMailbox } = parsed.data

  try {
    const created = await createOrganization(user.id, {
      name,
      slug: address,
      logo,
    })
    if (created.status === "address-taken") {
      return {
        ok: false,
        message: SHELL_ERROR_MESSAGES.invalidInput,
        fieldErrors: { address: [SHELL_VALIDATION_MESSAGES.addressTaken] },
      }
    }
    await completeOnboarding(user.id)
    await activateWorkspace(session.id, user.id, created.workspaceId)
  } catch (error) {
    console.error("[shell] Workspace was not created", errorCode(error))
    return { ok: false, message: SHELL_ERROR_MESSAGES.createFailed }
  }

  refresh()
  redirect(
    setupUrl(MAIL_SECTION_ROUTES.inbox, {
      notice: "created",
      setup: connectsMailbox ? "connect" : undefined,
    })
  )
}

export async function joinWorkspaceAction(
  input: unknown
): Promise<ShellActionResult> {
  const { user, session } = await requireVerifiedSession()
  const parsed = joinWorkspaceSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  try {
    const joined = await joinWithCode(user.email, parsed.data.invitationCode)
    if (!joined.ok) return joined
    await completeOnboarding(user.id)
    await activateWorkspace(session.id, user.id, joined.data)
  } catch (error) {
    console.error("[shell] Workspace was not joined", errorCode(error))
    return { ok: false, message: SHELL_ERROR_MESSAGES.joinFailed }
  }

  refresh()
  redirect(setupUrl(MAIL_SECTION_ROUTES.inbox, { notice: "joined" }))
}

export async function recognizeMailProviderAction(
  input: unknown
): Promise<ProviderRecognition> {
  await requireVerifiedSession()
  const parsed = mailAddressField.safeParse(input)
  if (!parsed.success) return { status: "unknown" }
  return recognizeProvider(mailDomain(parsed.data))
}

async function connectMailbox(
  input: unknown
): Promise<ShellActionResult<string>> {
  const { user, session } = await requireVerifiedSession()
  const parsed = connectMailboxSchema.safeParse(input)
  if (!parsed.success) return validationFailure(parsed.error)

  try {
    const workspace = await getActiveWorkspace(
      user.id,
      session.activeOrganizationId
    )
    if (!workspace) {
      return { ok: false, message: SHELL_ERROR_MESSAGES.connectFailed }
    }
    const actor = { userId: user.id, workspaceId: workspace.id }
    return isPasswordProvider(parsed.data.mailProvider)
      ? await connectPasswordMailbox(actor, parsed.data)
      : await requestMailboxAccess(actor, parsed.data)
  } catch (error) {
    console.error("[shell] Mailbox was not connected", errorCode(error))
    return { ok: false, message: SHELL_ERROR_MESSAGES.connectFailed }
  }
}

export async function connectMailboxAction(
  input: unknown
): Promise<ShellActionResult> {
  const connected = await connectMailbox(input)
  if (!connected.ok) return connected
  refresh()
  redirect(connected.data)
}
