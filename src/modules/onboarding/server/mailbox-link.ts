import "server-only"
import {
  disconnectMailbox,
  getMailbox,
  type MailboxActor,
} from "@/modules/accounts/server"
import {
  completeStep,
  getMailChoice,
  returnToStep,
  saveMailboxId,
} from "./progress"

export async function linkMailbox(userId: string, mailboxId: string) {
  const previous = await getMailChoice(userId)
  await saveMailboxId(userId, mailboxId)
  await completeStep(userId, "permission")
  if (previous?.mailboxId && previous.mailboxId !== mailboxId) {
    await disconnectMailbox(userId, previous.mailboxId)
  }
}

export async function releaseMailbox(userId: string) {
  const saved = await getMailChoice(userId)
  if (!saved?.mailboxId) return
  await returnToStep(userId, "permission")
  await disconnectMailbox(userId, saved.mailboxId)
}

export async function releaseMailboxOutside(actor: MailboxActor) {
  const saved = await getMailChoice(actor.userId)
  if (!saved?.mailboxId) return
  const isInside = await getMailbox(actor, saved.mailboxId)
  if (!isInside) await releaseMailbox(actor.userId)
}
