"use client"

import { useTransition } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import type { LocalMoment } from "@/lib/local-moment"
import type { ThreadItem } from "@/modules/inbox/@types"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import { useInboxMessage } from "@/modules/inbox/hooks/use-inbox-message"
import { useMomentLabel } from "@/modules/inbox/hooks/use-moment-label"
import {
  snoozeMailAction,
  wakeMailAction,
} from "@/modules/inbox/server/actions"
import type {
  SnoozeMailValues,
  WakeMailValues,
} from "@/modules/inbox/validators/snooze-mail"

export function useSnooze(threads: ThreadItem[], onDone?: () => void) {
  const t = useTranslations("inbox.snooze")
  const translate = useInboxMessage()
  const { labelOf } = useMomentLabel()
  const [isPending, startTransition] = useTransition()
  const mails = threads.map(({ id, bundled }) => ({
    id,
    isBundle: bundled.length > 0,
  }))

  function wake() {
    startTransition(async () => {
      const values: WakeMailValues = { mails }
      const result = await wakeMailAction(values).catch(() => undefined)
      if (!result?.ok) {
        toast.error(
          translate(result?.message ?? INBOX_ERROR_MESSAGES.wakeFailed)
        )
        return
      }
      toast.success(t("wokenDone"))
      onDone?.()
    })
  }

  function snooze(moment: LocalMoment) {
    startTransition(async () => {
      const values: SnoozeMailValues = { mails, moment }
      const result = await snoozeMailAction(values).catch(() => undefined)
      if (!result?.ok) {
        toast.error(
          translate(result?.message ?? INBOX_ERROR_MESSAGES.snoozeFailed)
        )
        return
      }
      toast.success(t("done", { count: mails.length, time: labelOf(moment) }), {
        action: { label: t("undo"), onClick: wake },
      })
      onDone?.()
    })
  }

  return { snooze, wake, isPending }
}
