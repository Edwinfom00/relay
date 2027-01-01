"use client"

import { useState } from "react"
import {
  CalendarClockIcon,
  PencilIcon,
  SendHorizontalIcon,
  Trash2Icon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import type { ScheduledItem } from "@/modules/inbox/@types"
import { useScheduledMail } from "@/modules/inbox/hooks/use-scheduled-mail"
import { ConfirmDialog } from "./confirm-dialog"
import { PanelButton } from "./panel-button"
import { SendLaterMenu } from "./send-later-menu"

type ScheduledActionsProps = {
  mail: ScheduledItem
}

export function ScheduledActions({ mail }: ScheduledActionsProps) {
  const t = useTranslations("inbox.schedule")
  const { pendingChange, sendNow, reschedule, edit, discard } =
    useScheduledMail(mail.id)
  const [isMoving, setIsMoving] = useState(false)
  const [confirms, setConfirms] = useState<"edit" | "delete">()
  const isLocked = !!pendingChange || mail.status === "sending"

  return (
    <div className="ml-auto flex items-center gap-1">
      <PanelButton
        label={t("edit")}
        disabled={isLocked}
        onClick={() => (mail.files.length > 0 ? setConfirms("edit") : edit())}
      >
        {pendingChange === "edit" ? <Spinner /> : <PencilIcon />}
      </PanelButton>
      <SendLaterMenu
        isOpen={isMoving}
        onOpenChange={setIsMoving}
        onPick={reschedule}
        trigger={
          <Button
            variant="ghost"
            size="icon"
            disabled={isLocked}
            aria-label={t("reschedule")}
            title={t("reschedule")}
            className="rounded-md text-muted-foreground"
          />
        }
      >
        {pendingChange === "move" ? <Spinner /> : <CalendarClockIcon />}
      </SendLaterMenu>
      <Button
        variant="secondary"
        disabled={isLocked}
        aria-label={t("sendNow")}
        className="mx-1 rounded-md"
        onClick={sendNow}
      >
        {pendingChange === "send" ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <SendHorizontalIcon data-icon="inline-start" />
        )}
        <span className="max-sm:hidden">
          {pendingChange === "send" ? t("sendingNow") : t("sendNow")}
        </span>
      </Button>
      <PanelButton
        label={t("delete")}
        variant="destructive"
        disabled={isLocked}
        className="text-destructive"
        onClick={() => setConfirms("delete")}
      >
        {pendingChange === "delete" ? <Spinner /> : <Trash2Icon />}
      </PanelButton>
      <ConfirmDialog
        isOpen={confirms === "edit"}
        title={t("editTitle")}
        description={t("editDescription")}
        cancelLabel={t("cancel")}
        confirmLabel={t("edit")}
        onClose={() => setConfirms(undefined)}
        onConfirm={edit}
      />
      <ConfirmDialog
        isDestructive
        isOpen={confirms === "delete"}
        title={t("deleteTitle")}
        description={t("deleteDescription")}
        cancelLabel={t("cancel")}
        confirmLabel={t("delete")}
        onClose={() => setConfirms(undefined)}
        onConfirm={discard}
      />
    </div>
  )
}
