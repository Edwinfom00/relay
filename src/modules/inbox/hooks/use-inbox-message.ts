"use client"

import { useTranslations } from "next-intl"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"

const MESSAGE_KEYS = Object.values(INBOX_ERROR_MESSAGES)

export function useInboxMessage() {
  const t = useTranslations("inbox")

  return (message?: string | null) => {
    const key = MESSAGE_KEYS.find((candidate) => candidate === message)
    return key ? t(key) : undefined
  }
}
