import "server-only"
import { after } from "next/server"
import { errorCode } from "@/lib/error-code"
import { MAIL_SECTION_ROUTES, mailboxRoute } from "@/lib/mail-sections"
import { requireVerifiedSession } from "@/lib/session"
import { setupUrl } from "@/lib/workspace-setup"
import {
  dispatchFirstSync,
  requestFirstSync,
  type MailboxActor,
} from "@/modules/accounts/server"
import {
  activateWorkspace,
  getActiveWorkspace,
} from "@/modules/workspaces/server"
import { isSyncedProvider } from "@/server/providers/mailbox-source"
import {
  completeAuthorization,
  type AddedMailboxSettings,
  type SavedAuthorization,
} from "./mail-authorization"

export async function startAddedMailbox(
  actor: MailboxActor,
  mailboxId: string,
  { name, importsOlderMail }: AddedMailboxSettings
) {
  const request = await requestFirstSync(actor, mailboxId, {
    name: name || null,
    importsOlderMail,
  })
  if (!request) throw new Error("The added mailbox was not found")
  after(() => dispatchFirstSync(request))
  return setupUrl(mailboxRoute(mailboxId), {
    notice: isSyncedProvider(request.provider) ? "copying" : "saved",
  })
}

export async function finishAddedMailbox(
  authorization: SavedAuthorization,
  settings: AddedMailboxSettings & { workspaceId: string },
  provider: string,
  params: URLSearchParams
) {
  const { user, session } = await requireVerifiedSession()

  function reopenWith(issue: string) {
    return setupUrl(MAIL_SECTION_ROUTES.inbox, {
      setup: "connect",
      issue,
      provider: authorization.provider,
    })
  }

  try {
    const workspace = await getActiveWorkspace(user.id, settings.workspaceId)
    if (!workspace) return reopenWith("failed")

    const actor = { userId: user.id, workspaceId: workspace.id }
    const result = await completeAuthorization(
      actor,
      authorization,
      provider,
      params
    )
    if (!result.ok) return reopenWith(result.issue)

    const url = await startAddedMailbox(actor, result.mailboxId, settings)
    if (session.activeOrganizationId !== workspace.id) {
      await activateWorkspace(session.id, user.id, workspace.id)
    }
    return url
  } catch (error) {
    console.error("[onboarding] Mailbox was not added", errorCode(error))
    return reopenWith("failed")
  }
}
