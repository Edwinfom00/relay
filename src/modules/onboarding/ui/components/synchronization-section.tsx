"use client"

import { useTranslations } from "next-intl"
import type { ImportState } from "@/modules/onboarding/@types"
import { useImportProgress } from "@/modules/onboarding/hooks/use-import-progress"
import { SortingLine } from "@/modules/onboarding/ui/components/sorting-line"
import { SynchronizationActions } from "@/modules/onboarding/ui/components/synchronization-actions"

type SynchronizationSectionProps = {
  initialState: ImportState
}

export function SynchronizationSection({
  initialState,
}: SynchronizationSectionProps) {
  const t = useTranslations("onboarding.synchronization")
  const providerName = useTranslations("common.mailProviders")
  const progress = useImportProgress(initialState)
  const { status, provider } = progress.state

  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-7 px-5 py-6 sm:px-8">
        <div
          key={status}
          role="status"
          className="flex flex-col items-center gap-4 text-center motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-bottom-8"
        >
          <h1 className="site-title max-w-4xl">
            {t.rich(`headline.${status}`, {
              key: (chunks) => (
                <span className="text-secondary dark:underline dark:decoration-2 dark:underline-offset-[0.14em]">
                  {chunks}
                </span>
              ),
            })}
          </h1>
          <p className="site-lead max-w-xl text-pretty text-muted-foreground">
            {t(`hint.${status}`, { provider: providerName(provider) })}
          </p>
        </div>
        <SynchronizationActions {...progress} />
      </div>
      <SortingLine state={progress.state} />
    </>
  )
}
