"use client"

import { useOptimistic, useTransition } from "react"
import { useLocale } from "next-intl"
import { setLocaleAction } from "@/lib/i18n/actions"
import type { Locale } from "@/lib/i18n/config"

export function useChangeLocale() {
  const locale = useLocale()
  const [selectedLocale, setSelectedLocale] = useOptimistic(locale)
  const [isPending, startTransition] = useTransition()

  function changeLocale(nextLocale: Locale) {
    if (nextLocale === selectedLocale) return
    startTransition(async () => {
      setSelectedLocale(nextLocale)
      await setLocaleAction(nextLocale)
    })
  }

  return { selectedLocale, changeLocale, isPending }
}
