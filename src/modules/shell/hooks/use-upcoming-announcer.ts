"use client"

import { useTranslations } from "next-intl"
import { toast } from "sonner"
import type { NavFeature } from "@/modules/shell/@types"

export function useUpcomingAnnouncer() {
  const t = useTranslations("shell.upcoming")

  return (feature: NavFeature) => {
    toast.info(t("notReady", { name: t(`features.${feature}.label`) }), {
      id: feature,
      description: t(`features.${feature}.description`),
    })
  }
}
