"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { InboxMailbox, MailboxCheck } from "@/modules/inbox/@types"
import { SYNC_STEP_MIN_MS } from "@/modules/inbox/constants"
import { syncMailboxAction } from "@/modules/inbox/server/actions"

async function checkMailbox(
  mailboxId: string
): Promise<Omit<MailboxCheck, "mailbox">> {
  try {
    const [result] = await Promise.all([
      syncMailboxAction({ mailboxId }),
      new Promise((resolve) => setTimeout(resolve, SYNC_STEP_MIN_MS)),
    ])
    if (result.ok) {
      return {
        status: result.data.outcome,
        newMessages: result.data.newMessages,
      }
    }
  } catch {
    return { status: "failed", newMessages: 0 }
  }
  return { status: "failed", newMessages: 0 }
}

export function useSyncMail(mailboxes: InboxMailbox[]) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [checks, setChecks] = useState<MailboxCheck[]>([])

  function updateCheck(
    mailboxId: string,
    change: Partial<Omit<MailboxCheck, "mailbox">>
  ) {
    setChecks((current) =>
      current.map((check) =>
        check.mailbox.id === mailboxId ? { ...check, ...change } : check
      )
    )
  }

  async function syncMail() {
    if (isPending) return
    setIsPending(true)
    setChecks(
      mailboxes.map((mailbox) => ({
        mailbox,
        status: "queued",
        newMessages: 0,
      }))
    )
    for (const { id } of mailboxes) {
      updateCheck(id, { status: "checking" })
      updateCheck(id, await checkMailbox(id))
    }
    setIsPending(false)
    router.refresh()
  }

  return { checks, isPending, syncMail }
}
