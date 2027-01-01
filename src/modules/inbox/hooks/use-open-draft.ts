"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import {
  isMailOpened,
  openMailDraft,
  resumeMail,
  useMailComposer,
} from "@/hooks/use-mail-composer"
import type { MailDraft } from "@/modules/inbox/@types"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import { MAIL_DRAFTS_API_ROUTE } from "@/modules/inbox/constants/composing"

async function fetchDraft(draftId: string): Promise<MailDraft> {
  const response = await fetch(`${MAIL_DRAFTS_API_ROUTE}/${draftId}`)
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

export function useOpenDraft() {
  const t = useTranslations("inbox")
  const { activeId } = useMailComposer()
  const [openingId, setOpeningId] = useState<string>()

  async function openDraft(draftId: string) {
    if (isMailOpened(draftId)) {
      resumeMail(draftId)
      return
    }
    setOpeningId(draftId)
    try {
      openMailDraft(draftId, await fetchDraft(draftId))
    } catch {
      toast.error(t(INBOX_ERROR_MESSAGES.draftNotOpened))
    } finally {
      setOpeningId(undefined)
    }
  }

  return { openDraft, openId: activeId ?? openingId }
}
