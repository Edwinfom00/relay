import "server-only"
import { redirect } from "next/navigation"
import { getMailbox } from "@/modules/accounts/server"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"
import { requireMailChoice } from "./require-mail-choice"
import { requireStep } from "./require-step"

export async function requireConnectedMailbox() {
  await requireStep("import")
  const { actor, mailboxId } = await requireMailChoice()
  const connected = mailboxId ? await getMailbox(actor, mailboxId) : undefined
  if (!mailboxId || !connected || connected.status === "access-lost") {
    redirect(ONBOARDING_ROUTES.permission)
  }
  return { actor, mailboxId, connected }
}
