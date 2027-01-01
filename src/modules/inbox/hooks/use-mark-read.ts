"use client"

import { useEffect, useRef, useSyncExternalStore } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { READ_MAILS_MAX } from "@/modules/inbox/constants/reading"
import type { ConversationEntry } from "@/modules/inbox/hooks/use-conversation"
import { useReconnectMailbox } from "@/modules/inbox/hooks/use-reconnect-mailbox"
import { markMailReadAction } from "@/modules/inbox/server/actions"

const APPROVAL_TOAST_ID = "mailbox-approval"

let hasAskedApproval = false

function subscribeToVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange)
  return () => document.removeEventListener("visibilitychange", onChange)
}

export function useMarkRead(entries: ConversationEntry[], isBundle: boolean) {
  const t = useTranslations("inbox.reading")
  const { reconnect } = useReconnectMailbox()
  const requestedRef = useRef(new Set<string>())
  const isVisible = useSyncExternalStore(
    subscribeToVisibility,
    () => document.visibilityState === "visible",
    () => false
  )
  const unreadIds = entries
    .filter(({ mail, isOpen }) => mail.isUnread && (!isBundle || isOpen))
    .map(({ mail }) => mail.id)
    .join()

  useEffect(() => {
    if (!isVisible || !unreadIds) return
    const messageIds = unreadIds
      .split(",")
      .filter((id) => !requestedRef.current.has(id))
      .slice(0, READ_MAILS_MAX)
    if (messageIds.length === 0) return
    messageIds.forEach((id) => requestedRef.current.add(id))

    async function markRead() {
      const result = await markMailReadAction({ messageIds }).catch(
        () => undefined
      )
      if (!result?.ok || result.data !== "unapproved" || hasAskedApproval) {
        return
      }
      hasAskedApproval = true
      toast.warning(t("approvalTitle"), {
        id: APPROVAL_TOAST_ID,
        description: t("approvalDescription"),
        duration: Infinity,
        closeButton: true,
        action: {
          label: t("approve"),
          onClick: () => reconnect({ messageId: messageIds[0] }),
        },
      })
    }

    void markRead()
  }, [isVisible, unreadIds, reconnect, t])
}
