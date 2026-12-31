"use client"

import { useMemo } from "react"
import { useTheme } from "next-themes"
import { buildMailDocument } from "@/lib/mail-document"
import { cn } from "@/lib/utils"
import { REMOTE_IMAGE_ATTRIBUTE } from "@/modules/inbox/constants/reading"
import { useMailFrame } from "@/modules/inbox/hooks/use-mail-frame"

type MailFrameProps = {
  title: string
  html: string
  isDesigned: boolean
  showsRemoteImages: boolean
  showsHistory: boolean
}

export function MailFrame({
  title,
  html,
  isDesigned,
  showsRemoteImages,
  showsHistory,
}: MailFrameProps) {
  const isDark = useTheme().resolvedTheme === "dark"
  const { frameRef, watch } = useMailFrame()
  const page = useMemo(
    () =>
      buildMailDocument({
        html,
        isDark,
        isDesigned,
        showsRemoteImages,
        showsHistory,
        remoteImageAttribute: REMOTE_IMAGE_ATTRIBUTE,
      }),
    [html, isDark, isDesigned, showsRemoteImages, showsHistory]
  )

  return (
    <div
      className={cn(
        "overflow-hidden",
        isDesigned && "dark:rounded-md dark:bg-white dark:p-3"
      )}
    >
      <iframe
        ref={frameRef}
        title={title}
        srcDoc={page}
        sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        onLoad={watch}
        className={cn(
          "block h-0 w-full border-0",
          isDesigned ? "scheme-light" : "scheme-light dark:scheme-dark"
        )}
      />
    </div>
  )
}
