"use client"

import { useOptimistic, useTransition } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { switchWorkspaceAction } from "@/modules/shell/server/actions"

export function useSwitchWorkspace(activeWorkspaceId: string) {
  const t = useTranslations("shell")
  const [isPending, startTransition] = useTransition()
  const [selectedId, setSelectedId] = useOptimistic(activeWorkspaceId)

  function switchWorkspace(workspaceId: string) {
    if (isPending || workspaceId === selectedId) return
    startTransition(async () => {
      setSelectedId(workspaceId)
      try {
        const result = await switchWorkspaceAction({ workspaceId })
        if (!result.ok) toast.error(t(result.message))
      } catch {
        toast.error(t("errors.switchFailed"))
      }
    })
  }

  return { selectedId, switchWorkspace, isPending }
}
