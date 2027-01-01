"use client"

import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import type { ThreadItem } from "@/modules/inbox/@types"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import { useInboxMessage } from "@/modules/inbox/hooks/use-inbox-message"
import { decideReplyAction } from "@/modules/inbox/server/actions"
import type { ReplyNeedValues } from "@/modules/inbox/validators/reply-need"

export function useReplyNeed(threads: ThreadItem[], onDone?: () => void) {
  const t = useTranslations("inbox.replyNeed")
  const translate = useInboxMessage()
  const [isPending, startTransition] = useTransition()
  const [decided, setDecided] = useState<boolean>()
  const isListed = threads.some(({ reply }) => reply)
  if (decided !== undefined && decided === isListed) setDecided(undefined)

  function decide(isNeeded: boolean, canUndo = true) {
    startTransition(async () => {
      const values: ReplyNeedValues = {
        mails: threads.map(({ id, bundled }) => ({
          id,
          isBundle: bundled.length > 0,
        })),
        isNeeded,
      }
      const result = await decideReplyAction(values).catch(() => undefined)
      if (!result?.ok) {
        toast.error(
          translate(result?.message ?? INBOX_ERROR_MESSAGES.replyNeedFailed)
        )
        return
      }
      setDecided(isNeeded)
      toast.success(
        t(isNeeded ? "marked" : "settled", { count: threads.length }),
        canUndo
          ? {
              action: {
                label: t("undo"),
                onClick: () => decide(!isNeeded, false),
              },
            }
          : undefined
      )
      onDone?.()
    })
  }

  return { isNeeded: decided ?? isListed, decide, isPending }
}

export type ReplyNeedState = ReturnType<typeof useReplyNeed>
