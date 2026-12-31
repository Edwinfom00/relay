import "server-only"
import { redirect } from "next/navigation"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"
import { getActiveWorkspace } from "@/modules/workspaces/server"
import { getMailChoice } from "./progress"
import { requireStep } from "./require-step"

export type MailChoice = {
  address: string
  provider: MailProvider
}

export async function requireMailChoice() {
  const { user, session } = await requireStep("permission")
  const [workspace, saved] = await Promise.all([
    getActiveWorkspace(user.id, session.activeOrganizationId),
    getMailChoice(user.id),
  ])
  if (!workspace) redirect(ONBOARDING_ROUTES.workspace)
  if (!saved?.mailAddress || !saved.mailProvider) {
    redirect(ONBOARDING_ROUTES.provider)
  }

  const choice: MailChoice = {
    address: saved.mailAddress,
    provider: saved.mailProvider,
  }
  return {
    actor: { userId: user.id, workspaceId: workspace.id },
    choice,
    mailboxId: saved.mailboxId,
  }
}
