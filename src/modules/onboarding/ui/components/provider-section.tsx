"use client"

import { useTranslations } from "next-intl"
import { useChooseProvider } from "@/modules/onboarding/hooks/use-choose-provider"
import { ProviderForm } from "@/modules/onboarding/ui/components/provider-form"
import { ProviderOrbit } from "@/modules/onboarding/ui/components/provider-orbit"
import type { ChooseProviderInput } from "@/modules/onboarding/validators/choose-provider"

type ProviderSectionProps = {
  defaultValues: ChooseProviderInput
}

export function ProviderSection({ defaultValues }: ProviderSectionProps) {
  const t = useTranslations("onboarding.provider")
  const choice = useChooseProvider(defaultValues)

  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-6 sm:px-8">
        <h1 className="site-lead text-center text-muted-foreground motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in">
          {t("title")}
        </h1>
        <ProviderForm {...choice} />
      </div>
      <ProviderOrbit
        selected={choice.provider}
        isSearching={choice.recognition.status === "checking"}
        disabled={choice.isPending}
        onSelect={choice.pickProvider}
      />
    </>
  )
}
