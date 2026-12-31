import Link from "next/link"
import { useTranslations } from "next-intl"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { ImportState } from "@/modules/onboarding/@types"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"

type ImportStatusProps = {
  state: ImportState
}

export function ImportStatus({ state }: ImportStatusProps) {
  const t = useTranslations("onboarding.importStatus")
  const providerName = useTranslations("common.mailProviders")
  const { status, provider, copiedMessages, totalMessages } = state

  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="site-body text-pretty">
        {t(status, {
          provider: providerName(provider),
          copied: copiedMessages,
          total: totalMessages,
        })}
      </p>
      {!state.isLocked && (
        <Link
          href={
            status === "accessLost"
              ? ONBOARDING_ROUTES.permission
              : ONBOARDING_ROUTES.import
          }
          className={cn(
            buttonVariants({ variant: "secondary" }),
            "h-10 w-full rounded-md"
          )}
        >
          {status === "accessLost" ? t("reconnect") : t("retry")}
        </Link>
      )}
    </div>
  )
}
