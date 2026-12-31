"use client"

import { FailureState } from "@/components/shared/failure-state"
import { Logo } from "@/components/shared/logo"
import { RetryButton } from "@/components/shared/retry-button"
import { SiteSurface } from "@/components/shared/site-surface"
import { useRetry } from "@/hooks/use-retry"
import { errorDigest } from "@/lib/error-digest"
import { cn } from "@/lib/utils"
import { GLOBAL_ERROR_COPY } from "@/modules/site/constants/global-error"
import { useStandaloneDisplay } from "@/modules/site/hooks/use-standalone-display"

type GlobalErrorViewProps = {
  error: unknown
  retry: () => void
}

export function GlobalErrorView({ error, retry }: GlobalErrorViewProps) {
  const { locale, isDark } = useStandaloneDisplay()
  const { isPending, onRetry } = useRetry(retry)
  const copy = GLOBAL_ERROR_COPY[locale]
  const digest = errorDigest(error)

  return (
    <html
      lang={locale}
      className={cn("h-full antialiased", isDark && "dark")}
    >
      <body className="flex min-h-full flex-col">
        <title>{copy.metaTitle}</title>
        <SiteSurface className="min-h-svh overflow-x-clip">
          <header className="px-5 py-5 sm:px-8">
            <Logo />
          </header>
          <main className="flex flex-1 flex-col">
            <FailureState
              digits={["5", "0"]}
              mood={isPending ? "sending" : "worried"}
              ringText={copy.ring}
              title={copy.title}
              description={copy.description}
              reference={digest && `${copy.reference} ${digest}`}
            >
              <RetryButton
                isPending={isPending}
                label={copy.retry}
                onRetry={onRetry}
              />
            </FailureState>
          </main>
        </SiteSurface>
      </body>
    </html>
  )
}
