"use client"

import { useCallback, useTransition } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import { reconnectMailboxAction } from "@/modules/inbox/server/actions"
import type { ReconnectMailboxValues } from "@/modules/inbox/validators/reconnect-mailbox"

export function useReconnectMailbox() {
  const t = useTranslations("inbox")
  const [isReconnecting, startTransition] = useTransition()

  const reconnect = useCallback(
    (target: ReconnectMailboxValues) =>
      startTransition(async () => {
        const result = await reconnectMailboxAction(target).catch(
          () => undefined
        )
        if (result?.ok) window.location.assign(result.data)
        else toast.error(t(result?.message ?? INBOX_ERROR_MESSAGES.reconnectFailed))
      }),
    [t]
  )

  return { reconnect, isReconnecting }
}
