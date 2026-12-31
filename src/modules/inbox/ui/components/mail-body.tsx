"use client"

import { useState } from "react"
import { ImageOffIcon, RotateCwIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ConversationEntry } from "@/modules/inbox/hooks/use-conversation"
import { useTrustedSender } from "@/modules/inbox/hooks/use-trusted-senders"
import { HistoryToggle } from "./history-toggle"
import { MailFrame } from "./mail-frame"
import { MailText } from "./mail-text"

type MailBodyProps = {
  entry: ConversationEntry
  isFirst: boolean
  showsPlainText: boolean
}

const NOTICE_CLASS_NAME =
  "app-meta flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border px-3 py-1.5 text-muted-foreground"

export function MailBody({ entry, isFirst, showsPlainText }: MailBodyProps) {
  const t = useTranslations("inbox.reading")
  const { mail, content, hasContentFailed, isRetrying, retryContent } = entry
  const { isTrusted, trust } = useTrustedSender(mail.sender.address)
  const [showsImages, setShowsImages] = useState(false)
  const [showsHistory, setShowsHistory] = useState(false)

  const retryButton = (
    <Button
      variant="ghost"
      size="xs"
      disabled={isRetrying}
      className="ml-auto rounded-md"
      onClick={retryContent}
    >
      <RotateCwIcon data-icon="inline-start" />
      {t("retry")}
    </Button>
  )

  if (hasContentFailed) {
    return (
      <div className="flex flex-col gap-3">
        <div role="status" className={NOTICE_CLASS_NAME}>
          {t("contentFailed")}
          {retryButton}
        </div>
        <p className="app-body wrap-anywhere">{mail.snippet}</p>
      </div>
    )
  }

  if (!content) {
    return (
      <div role="status" className="flex flex-col gap-2.5 py-1">
        <span className="sr-only">{t("loading")}</span>
        <Skeleton className="h-3.5 w-full rounded-md" />
        <Skeleton className="h-3.5 w-11/12 rounded-md" />
        <Skeleton className="h-3.5 w-3/5 rounded-md" />
      </div>
    )
  }

  const { html, text, isOriginal, isDesigned, hasRemoteImages } = content
  if (!html || showsPlainText) {
    return (
      <div className="flex flex-col gap-3">
        {!isOriginal && (
          <div role="status" className={NOTICE_CLASS_NAME}>
            {t("savedCopy")}
            {retryButton}
          </div>
        )}
        {text ? (
          <MailText text={text} />
        ) : (
          <p className="app-body text-muted-foreground">{t("noContent")}</p>
        )}
      </div>
    )
  }

  const allowsImages = isTrusted || showsImages
  const foldsHistory = content.hasHistory && !isFirst

  return (
    <div className="flex flex-col gap-3">
      {hasRemoteImages && !allowsImages && (
        <div className={NOTICE_CLASS_NAME}>
          <span className="flex items-center gap-2 py-1">
            <ImageOffIcon aria-hidden="true" className="size-3.5 shrink-0" />
            {t("imagesHidden")}
          </span>
          <span className="ml-auto flex flex-wrap gap-1">
            <Button
              variant="ghost"
              size="xs"
              className="rounded-md text-foreground"
              onClick={() => setShowsImages(true)}
            >
              {t("showImages")}
            </Button>
            {mail.sender.address && (
              <Button
                variant="ghost"
                size="xs"
                className="rounded-md"
                onClick={trust}
              >
                {t("alwaysShowImages")}
              </Button>
            )}
          </span>
        </div>
      )}
      <MailFrame
        title={mail.subject}
        html={html}
        isDesigned={isDesigned}
        showsRemoteImages={allowsImages}
        showsHistory={!foldsHistory || showsHistory}
      />
      {foldsHistory && (
        <HistoryToggle
          isShown={showsHistory}
          onToggle={() => setShowsHistory(!showsHistory)}
        />
      )}
    </div>
  )
}
