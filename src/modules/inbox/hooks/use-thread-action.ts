"use client"

import { useTranslations } from "next-intl"
import { toast } from "sonner"
import type { ThreadAction } from "@/modules/inbox/@types"

export function useThreadAction() {
  const t = useTranslations("inbox")

  return (action: ThreadAction) =>
    toast.info(
      t("selection.notReady", { action: t(`reading.actions.${action}`) }),
      { id: action, description: t("selection.notReadyDescription") }
    )
}
