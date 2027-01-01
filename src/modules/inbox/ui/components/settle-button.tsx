"use client"

import { CheckCheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Spinner } from "@/components/ui/spinner"
import type { ThreadItem } from "@/modules/inbox/@types"
import { useReplyNeed } from "@/modules/inbox/hooks/use-reply-need"
import { PanelButton } from "./panel-button"

type SettleButtonProps = {
  threads: ThreadItem[]
  onDone: () => void
}

export function SettleButton({ threads, onDone }: SettleButtonProps) {
  const t = useTranslations("inbox.replyNeed")
  const { decide, isPending } = useReplyNeed(threads, onDone)

  return (
    <PanelButton
      label={t("settle")}
      disabled={isPending}
      onClick={() => decide(false)}
    >
      {isPending ? <Spinner /> : <CheckCheckIcon />}
    </PanelButton>
  )
}
