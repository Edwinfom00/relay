"use client"

import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import type { OpenThread } from "@/modules/inbox/hooks/use-open-thread"
import { BundledMail } from "./bundled-mail"
import { LetterStack } from "./letter-stack"
import { MailPanel, READING_PANEL_CLASS_NAME } from "./mail-panel"
import { PanelButton } from "./panel-button"

type ReadingPanelProps = {
  reading: OpenThread
}

export function ReadingPanel({ reading }: ReadingPanelProps) {
  const t = useTranslations("inbox.reading")
  const { thread, closeThread, openPrevious, openNext } = reading

  return (
    <MailPanel
      aria-label={t("label")}
      className={cn(READING_PANEL_CLASS_NAME, !thread && "max-lg:hidden")}
    >
      {thread && (
        <header className="flex h-14 shrink-0 items-center gap-1 border-b px-3">
          <PanelButton label={t("close")} onClick={closeThread}>
            <XIcon />
          </PanelButton>
          <Separator orientation="vertical" className="mx-1.5 my-auto h-4!" />
          <PanelButton
            label={t("previous")}
            disabled={!openPrevious}
            onClick={openPrevious}
          >
            <ChevronLeftIcon />
          </PanelButton>
          <PanelButton
            label={t("next")}
            disabled={!openNext}
            onClick={openNext}
          >
            <ChevronRightIcon />
          </PanelButton>
        </header>
      )}
      {thread && thread.bundled.length > 0 ? (
        <BundledMail key={thread.id} thread={thread} />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-8 overflow-y-auto p-6 text-center">
          <LetterStack person={thread?.person} logo={thread?.logo} />
          <div
            aria-live="polite"
            className="flex w-full max-w-sm flex-col items-center gap-2"
          >
            {thread && (
              <Badge variant="outline" className="app-meta mb-1 rounded-md">
                {t("soon")}
              </Badge>
            )}
            <h2 className="app-title line-clamp-2 max-w-full text-balance wrap-anywhere">
              {thread ? thread.subject : t("emptyTitle")}
            </h2>
            <p className="app-body text-balance text-muted-foreground">
              {thread ? t("soonDescription") : t("emptyDescription")}
            </p>
          </div>
        </div>
      )}
    </MailPanel>
  )
}
