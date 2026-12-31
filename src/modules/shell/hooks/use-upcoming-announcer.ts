"use client"

import { useTranslations } from "next-intl"
import { toast } from "sonner"
import type { UpcomingFeature } from "@/modules/shell/@types"

export function useUpcomingAnnouncer() {
  const t = useTranslations("shell.upcoming")

  return (feature: UpcomingFeature) => {
    toast.info(t("notReady", { name: t(`features.${feature}.label`) }), {
      id: feature,
      description: t(`features.${feature}.description`),
    })
  }
}
