"use client"

import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { openMailDraft } from "@/hooks/use-mail-composer"
import type { LocalMoment } from "@/lib/local-moment"
import { openedMailUrl } from "@/lib/mail-arrival"
import { MAIL_SECTION_ROUTES } from "@/lib/mail-sections"
import type {
  InboxActionResult,
  InboxErrorMessageKey,
} from "@/modules/inbox/@types"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import { useInboxMessage } from "@/modules/inbox/hooks/use-inbox-message"
import { useMomentLabel } from "@/modules/inbox/hooks/use-moment-label"
import {
  discardScheduledMailAction,
  rescheduleMailAction,
  returnToDraftsAction,
  sendScheduledMailAction,
} from "@/modules/inbox/server/actions"

type ScheduledChange = "send" | "move" | "edit" | "delete"

export function useScheduledMail(id: string) {
  const t = useTranslations("inbox")
  const translate = useInboxMessage()
  const router = useRouter()
  const { labelOf } = useMomentLabel()
  const [isPending, startTransition] = useTransition()
  const [change, setChange] = useState<ScheduledChange>()

  function run<TData>(
    kind: ScheduledChange,
    request: () => Promise<InboxActionResult<TData>>,
    fallback: InboxErrorMessageKey,
    onDone: (data: TData) => void
  ) {
    setChange(kind)
    startTransition(async () => {
      const result = await request().catch(() => undefined)
      if (result?.ok) onDone(result.data)
      else toast.error(translate(result?.message ?? fallback))
    })
  }

  return {
    pendingChange: isPending ? change : undefined,
    sendNow: () =>
      run(
        "send",
        () => sendScheduledMailAction({ id }),
        INBOX_ERROR_MESSAGES.sendUncertain,
        () => toast.success(t("reply.sent"))
      ),
    reschedule: (moment: LocalMoment) =>
      run(
        "move",
        () => rescheduleMailAction({ id, moment }),
        INBOX_ERROR_MESSAGES.scheduledNotChanged,
        () =>
          toast.success(t("schedule.moved", { time: labelOf(moment) }))
      ),
    edit: () =>
      run(
        "edit",
        () => returnToDraftsAction({ id }),
        INBOX_ERROR_MESSAGES.scheduledNotChanged,
        (returned) => {
          toast.info(t("schedule.returned"))
          if (returned.kind === "mail") openMailDraft(id, returned.draft)
          else {
            router.push(
              openedMailUrl(returned.answeredId, MAIL_SECTION_ROUTES.drafts)
            )
          }
        }
      ),
    discard: () =>
      run(
        "delete",
        () => discardScheduledMailAction({ id }),
        INBOX_ERROR_MESSAGES.scheduledNotChanged,
        () => toast.success(t("schedule.deleted"))
      ),
  }
}
