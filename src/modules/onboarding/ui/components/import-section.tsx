"use client"

import { useTranslations } from "next-intl"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { useStartImport } from "@/modules/onboarding/hooks/use-start-import"
import { ImportForm } from "@/modules/onboarding/ui/components/import-form"
import { MailDrawer } from "@/modules/onboarding/ui/components/mail-drawer"
import type { StartImportValues } from "@/modules/onboarding/validators/start-import"

type ImportSectionProps = {
  address: string
  provider: MailProvider
  startLabel: string
  isSupported: boolean
  defaultValues: StartImportValues
}

export function ImportSection({
  address,
  provider,
  startLabel,
  isSupported,
  defaultValues,
}: ImportSectionProps) {
  const t = useTranslations("onboarding.import")
  const request = useStartImport(defaultValues)

  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-6 sm:px-8">
        <h1 className="site-lead text-center text-muted-foreground motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in">
          {t("title")}
        </h1>
        <ImportForm
          {...request}
          provider={provider}
          isSupported={isSupported}
        />
      </div>
      <MailDrawer
        name={request.name}
        address={address}
        provider={provider}
        startLabel={startLabel}
        importsOlderMail={request.importsOlderMail}
        isPending={request.isPending}
      />
    </>
  )
}
