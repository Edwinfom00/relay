"use client"

import { ReplyIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Spinner } from "@/components/ui/spinner"
import { useShortcuts } from "@/hooks/use-shortcuts"
import type { ThreadReply } from "@/modules/inbox/@types"
import { READING_KEYS } from "@/modules/inbox/constants/reading"

type ReplyNoticeProps = {
  reply?: ThreadReply
  isPending: boolean
  onSettle: () => void
}

export function ReplyNotice({ reply, isPending, onSettle }: ReplyNoticeProps) {
  const t = useTranslations("inbox.replyNeed")
  useShortcuts({ [READING_KEYS.settle]: isPending ? undefined : onSettle })

  return (
    <div className="flex shrink-0 items-center gap-2.5 border-b px-5 py-2 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in">
      <ReplyIcon
        aria-hidden="true"
        className="size-4 shrink-0 text-secondary dark:text-foreground"
      />
      <p className="app-item line-clamp-2 min-w-0 flex-1" title={reply?.excerpt}>
        {t(`reasons.${reply?.kind ?? "marked"}`)}
        {reply?.excerpt && (
          <span className="font-normal text-muted-foreground">
            {" "}
            {t("excerpt", { text: reply.excerpt })}
          </span>
        )}
      </p>
      <Button
        variant="outline"
        size="sm"
        disabled={isPending}
        aria-keyshortcuts={READING_KEYS.settle}
        className="rounded-md"
        onClick={onSettle}
      >
        {isPending && <Spinner data-icon="inline-start" />}
        {t("settle")}
        <Kbd className="uppercase max-md:hidden">{READING_KEYS.settle}</Kbd>
      </Button>
    </div>
  )
}
