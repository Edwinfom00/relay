"use client"

import { useCallback, useTransition } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import { reconnectMailboxAction } from "@/modules/inbox/server/actions"

export function useReconnectMailbox() {
  const t = useTranslations("inbox")
  const [isReconnecting, startTransition] = useTransition()

  const reconnect = useCallback(
    (messageId: string) =>
      startTransition(async () => {
        const result = await reconnectMailboxAction({ messageId }).catch(
          () => undefined
        )
        if (result?.ok) window.location.assign(result.data)
        else toast.error(t(result?.message ?? INBOX_ERROR_MESSAGES.reconnectFailed))
      }),
    [t]
  )

  return { reconnect, isReconnecting }
}
