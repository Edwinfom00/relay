"use client"

import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Separator } from "@/components/ui/separator"
import { useShortcuts } from "@/hooks/use-shortcuts"
import { cn } from "@/lib/utils"
import { READING_KEYS } from "@/modules/inbox/constants/reading"
import type { OpenThread } from "@/modules/inbox/hooks/use-open-thread"
import { ConversationView } from "./conversation-view"
import { LetterStack } from "./letter-stack"
import { MailPanel, READING_PANEL_CLASS_NAME } from "./mail-panel"
import { PanelButton } from "./panel-button"
import { ShortcutList } from "./shortcut-list"

type ReadingPanelProps = {
  reading: OpenThread
}

export function ReadingPanel({ reading }: ReadingPanelProps) {
  const t = useTranslations("inbox.reading")
  const { thread, closeThread, openPrevious, openNext } = reading
  useShortcuts({
    [READING_KEYS.next]: openNext,
    [READING_KEYS.previous]: openPrevious,
    [READING_KEYS.close]: thread && closeThread,
  })

  return (
    <MailPanel
      aria-label={t("label")}
      className={cn(READING_PANEL_CLASS_NAME, !thread && "max-lg:hidden")}
    >
      {thread ? (
        <ConversationView
          key={thread.id}
          thread={thread}
          navigation={
            <>
              <PanelButton
                label={t("close")}
                shortcut="Esc"
                onClick={closeThread}
              >
                <XIcon />
              </PanelButton>
              <Separator
                orientation="vertical"
                className="mx-1.5 my-auto h-4!"
              />
              <PanelButton
                label={t("previous")}
                shortcut="K"
                disabled={!openPrevious}
                onClick={openPrevious}
              >
                <ChevronLeftIcon />
              </PanelButton>
              <PanelButton
                label={t("next")}
                shortcut="J"
                disabled={!openNext}
                onClick={openNext}
              >
                <ChevronRightIcon />
              </PanelButton>
            </>
          }
        />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-8 overflow-y-auto p-6 text-center">
          <LetterStack />
          <div className="flex w-full max-w-sm flex-col items-center gap-2">
            <h2 className="app-title text-balance">{t("emptyTitle")}</h2>
            <p className="app-body text-balance text-muted-foreground">
              {t("emptyDescription")}
            </p>
          </div>
          <ShortcutList />
        </div>
      )}
    </MailPanel>
  )
}
