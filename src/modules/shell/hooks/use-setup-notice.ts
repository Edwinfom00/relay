"use client"

import { useEffect } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import type { SetupNotice, WorkspaceSetup } from "@/lib/workspace-setup"
import { showSetup } from "./use-workspace-setup"

const NOTICE_ID = "workspace-setup"

export function useSetupNotice(notice?: SetupNotice, setup?: WorkspaceSetup) {
  const t = useTranslations("shell.setup.notices")

  useEffect(() => {
    if (!notice) return
    toast.success(t(`${notice}.title`), {
      id: NOTICE_ID,
      description: t(`${notice}.description`),
    })
    showSetup(setup)
  }, [notice, setup, t])
}
