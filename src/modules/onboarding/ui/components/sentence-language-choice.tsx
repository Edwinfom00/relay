"use client"

import { useTranslations } from "next-intl"
import { useChangeLocale } from "@/hooks/use-change-locale"
import { LOCALES } from "@/lib/i18n/config"
import { SentenceChoice } from "@/modules/onboarding/ui/components/sentence-choice"

type SentenceLanguageChoiceProps = {
  disabled: boolean
}

export function SentenceLanguageChoice({
  disabled,
}: SentenceLanguageChoiceProps) {
  const t = useTranslations("onboarding.profile")
  const { selectedLocale, changeLocale, isPending } = useChangeLocale()

  return (
    <SentenceChoice
      label={t("languageLabel")}
      options={LOCALES.map((locale, index) => ({
        value: locale,
        label: t(`languages.${locale}`),
        lang: locale,
        textAfter: index < LOCALES.length - 1 ? " " : t("languageAfter"),
      }))}
      selected={selectedLocale}
      disabled={disabled}
      isBusy={isPending}
      onSelect={changeLocale}
    />
  )
}
