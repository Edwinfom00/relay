"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { FailureState } from "@/components/shared/failure-state"
import { RetryButton } from "@/components/shared/retry-button"
import { buttonVariants } from "@/components/ui/button"
import { useRetry } from "@/hooks/use-retry"
import { errorDigest } from "@/lib/error-digest"
import { cn } from "@/lib/utils"
import { FailurePage } from "@/modules/site/ui/components/failure-page"

type ServerErrorViewProps = {
  error: unknown
  retry: () => void
}

export function ServerErrorView({ error, retry }: ServerErrorViewProps) {
  const t = useTranslations("common.error")
  const { isPending, onRetry } = useRetry(retry)
  const digest = errorDigest(error)

  return (
    <FailurePage>
      <FailureState
        digits={["5", "0"]}
        mood={isPending ? "sending" : "worried"}
        ringText={t("ring")}
        title={t("title")}
        description={t("description")}
        reference={digest && t("reference", { digest })}
      >
        <RetryButton
          isPending={isPending}
          label={t("retry")}
          onRetry={onRetry}
        />
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 rounded-md px-5"
          )}
        >
          {t("home")}
        </Link>
      </FailureState>
    </FailurePage>
  )
}
