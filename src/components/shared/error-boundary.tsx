"use client"

import { catchError, type ErrorInfo } from "next/error"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"

type ErrorFallbackProps = {
  fallback?: React.ReactNode
}

function DefaultFallback({ retry }: Pick<ErrorInfo, "retry">) {
  const t = useTranslations("common.error")

  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-4 p-8"
    >
      <p className="app-body">{t("title")}</p>
      <Button
        variant="outline"
        className="rounded-md"
        onClick={() => retry()}
      >
        {t("retry")}
      </Button>
    </div>
  )
}

function ErrorFallback({ fallback }: ErrorFallbackProps, { retry }: ErrorInfo) {
  return fallback ?? <DefaultFallback retry={retry} />
}

export const ErrorBoundary = catchError(ErrorFallback)
