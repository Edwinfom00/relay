"use client"

import { useState } from "react"
import { RefreshCwIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { SortingLine } from "@/components/shared/sorting-line"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { LineStatus } from "@/lib/sorting-line"
import { cn } from "@/lib/utils"
import type { InboxMailbox, MailboxCheck } from "@/modules/inbox/@types"
import { useSyncMail } from "@/modules/inbox/hooks/use-sync-mail"
import { PanelButton } from "./panel-button"
import { SyncMailboxRow } from "./sync-mailbox-row"

type SyncDialogProps = {
  mailboxes: InboxMailbox[]
}

const LINE_STATUSES: Record<MailboxCheck["status"], LineStatus> = {
  queued: "waiting",
  checking: "checking",
  upToDate: "empty",
  postponed: "waiting",
  notReady: "waiting",
  failed: "failed",
  accessLost: "accessLost",
}

export function SyncDialog({ mailboxes }: SyncDialogProps) {
  const t = useTranslations("inbox.sync")
  const [isOpen, setIsOpen] = useState(false)
  const { checks, isPending, syncMail } = useSyncMail(mailboxes)

  const newMessages = checks.reduce(
    (total, check) => total + check.newMessages,
    0
  )
  const finished = checks.filter(
    ({ status }) => status !== "queued" && status !== "checking"
  )
  const checked = finished.find(({ status }) => status === "upToDate")
  const problem = finished.find(
    ({ status }) =>
      status !== "upToDate" && (status !== "notReady" || !checked)
  )
  const shown =
    checks.find(({ status }) => status === "checking") ??
    checks.find((check) => check.newMessages > 0) ??
    problem ??
    checked ??
    checks.at(0)
  const summary =
    isPending && newMessages === 0
      ? t("looking")
      : t("newMessages", { count: newMessages })

  function readTitle() {
    if (isPending) return t("checking")
    if (newMessages > 0) return summary
    return problem ? t("incomplete") : t("upToDate")
  }

  function openAndSync() {
    setIsOpen(true)
    void syncMail()
  }

  return (
    <>
      <PanelButton
        label={isPending ? t("checking") : t("start")}
        aria-haspopup="dialog"
        onClick={openAndSync}
      >
        <RefreshCwIcon
          className={cn(isPending && "motion-safe:animate-spin")}
        />
      </PanelButton>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="flex max-h-[calc(100svh-2rem)] flex-col gap-0 overflow-hidden rounded-md p-0 sm:max-w-2xl">
          <DialogHeader className="items-center gap-1.5 px-12 pt-8 pb-5 text-center">
            <DialogTitle className="app-title" aria-live="polite">
              {readTitle()}
            </DialogTitle>
            <DialogDescription className="app-body">
              {isPending ? t("hint") : t("doneHint")}
            </DialogDescription>
          </DialogHeader>
          <ul className="mx-6 mb-6 flex min-h-12 flex-col divide-y overflow-y-auto rounded-md border">
            {checks.map((check) => (
              <SyncMailboxRow key={check.mailbox.id} check={check} />
            ))}
          </ul>
          {shown && (
            <SortingLine
              isCompact
              state={{
                status:
                  !isPending && shown.newMessages > 0
                    ? "completed"
                    : LINE_STATUSES[shown.status],
                provider: shown.mailbox.provider,
                address: shown.mailbox.address,
                name: shown.mailbox.name || shown.mailbox.address,
                copiedMessages: newMessages,
                totalMessages: newMessages,
              }}
              progress={{
                label: t("progressLabel"),
                percent: (finished.length / checks.length) * 100,
                summary,
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
