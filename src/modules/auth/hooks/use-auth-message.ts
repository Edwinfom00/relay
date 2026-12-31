"use client"

import { useTranslations } from "next-intl"
import type { AuthMessageKey } from "@/modules/auth/@types"
import { AUTH_MESSAGE_VALUES } from "@/modules/auth/constants"

export function useAuthMessage() {
  const t = useTranslations("auth")

  return (key?: string | null) => {
    if (!key) return undefined
    const messageKey = key as AuthMessageKey
    return t.has(messageKey) ? t(messageKey, AUTH_MESSAGE_VALUES) : key
  }
}
