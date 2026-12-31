import { createTranslator } from "next-intl"
import en from "@/messages/en.json"
import fr from "@/messages/fr.json"
import type { Locale } from "./config"

const MESSAGES: Record<Locale, typeof en> = { en, fr }

export function createEmailTranslator(locale: Locale) {
  return createTranslator({
    locale,
    messages: MESSAGES[locale],
    namespace: "emails",
  })
}
