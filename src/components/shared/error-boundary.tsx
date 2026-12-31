"use client"

import { catchError, type ErrorInfo } from "next/error"
import { useTranslations } from "next-intl"
import { FailureState } from "@/components/shared/failure-state"
import { RetryButton } from "@/components/shared/retry-button"
import { SiteSurface } from "@/components/shared/site-surface"
import { useRetry } from "@/hooks/use-retry"
import { errorDigest } from "@/lib/error-digest"

type ErrorFallbackProps = {
  fallback?: React.ReactNode
}

function DefaultFallback({ error, retry }: Pick<ErrorInfo, "error" | "retry">) {
  const t = useTranslations("common.error")
  const { isPending, onRetry } = useRetry(retry)
  const digest = errorDigest(error)

  return (
    <SiteSurface>
      <div role="alert" className="flex flex-1 flex-col">
        <FailureState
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
        </FailureState>
      </div>
    </SiteSurface>
  )
}

function ErrorFallback(
  { fallback }: ErrorFallbackProps,
  { error, retry }: ErrorInfo
) {
  return fallback ?? <DefaultFallback error={error} retry={retry} />
}

export const ErrorBoundary = catchError(ErrorFallback)
