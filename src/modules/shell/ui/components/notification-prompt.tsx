"use client"

import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import type { NotificationAccess } from "@/modules/shell/@types"
import { useNotifications } from "@/modules/shell/hooks/use-notifications"
import { NotificationArt } from "./notification-art"

type NotificationPromptProps = {
  access: NotificationAccess
}

const TITLE_ID = "notification-prompt-title"

const DESCRIPTION_ID = "notification-prompt-description"

export function NotificationPrompt({ access }: NotificationPromptProps) {
  const t = useTranslations("shell.notifications.prompt")
  const { status, isPending, turnOn, decline } = useNotifications(access)

  if (status !== "undecided") return null

  return (
    <section
      role="dialog"
      aria-labelledby={TITLE_ID}
      aria-describedby={DESCRIPTION_ID}
      className="fixed inset-x-3 bottom-3 z-40 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-xl sm:left-auto sm:w-88 md:right-5 md:bottom-5 motion-safe:animate-in motion-safe:delay-1000 motion-safe:duration-500 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-6"
    >
      <NotificationArt />
      <div className="flex flex-col gap-1.5 px-5 pt-4">
        <h2 id={TITLE_ID} className="app-title">
          {t("title")}
        </h2>
        <p id={DESCRIPTION_ID} className="app-body text-muted-foreground">
          {t("description")}
        </p>
      </div>
      <div className="flex flex-wrap gap-2 px-5 pt-4 pb-5">
        <Button
          size="lg"
          disabled={isPending}
          className="flex-1 rounded-md"
          onClick={turnOn}
        >
          {isPending && <Spinner data-icon="inline-start" />}
          {isPending ? t("pending") : t("turnOn")}
        </Button>
        <Button
          variant="outline"
          size="lg"
          disabled={isPending}
          className="rounded-md"
          onClick={decline}
        >
          {t("decline")}
        </Button>
      </div>
    </section>
  )
}
