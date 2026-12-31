"use client"

import { useSyncExternalStore } from "react"
import { useMediaQuery } from "@/hooks/use-media-query"
import { DEFAULT_LOCALE, LOCALE_COOKIE, type Locale } from "@/lib/i18n/config"
import { negotiateLocale } from "@/lib/i18n/negotiate-locale"

const THEME_STORAGE_KEY = "theme"

function subscribe() {
  return () => undefined
}

function readLocale(): Locale {
  const cookieLocale = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${LOCALE_COOKIE}=`))
    ?.split("=")[1]
  return negotiateLocale(cookieLocale, navigator.languages.join(","))
}

function readTheme() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY)
  } catch {
    return null
  }
}

export function useStandaloneDisplay() {
  const locale = useSyncExternalStore(
    subscribe,
    readLocale,
    () => DEFAULT_LOCALE
  )
  const theme = useSyncExternalStore(subscribe, readTheme, () => null)
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)")
  const isDark = theme === "dark" || (theme !== "light" && prefersDark)

  return { locale, isDark }
}
