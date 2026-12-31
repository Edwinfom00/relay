"use client"

import { useEffect } from "react"

type DocumentLocaleProps = {
  locale: string
}

export function DocumentLocale({ locale }: DocumentLocaleProps) {
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  return null
}
