"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import {
  closeMail,
  foldMail,
  isMailActive,
  resumeMail,
  type OpenedMail,
} from "@/hooks/use-mail-composer"
import type { InboxMailbox, WorkspaceStamp } from "@/modules/inbox/@types"
import { useComposeMail } from "@/modules/inbox/hooks/use-compose-mail"
import { ComposeMailForm } from "./compose-mail-form"
import { FoldedMail } from "./folded-mail"

type MailComposerProps = {
  mail: OpenedMail
  isActive: boolean
  mailboxes: InboxMailbox[]
  workspace: WorkspaceStamp
}

export function MailComposer({
  mail,
  isActive,
  mailboxes,
  workspace,
}: MailComposerProps) {
  const t = useTranslations("inbox.compose")
  const [isLeaving, setIsLeaving] = useState(false)
  const recipientsId = `mail-${mail.id}-to`

  function leave() {
    if (isMailActive(mail.id)) {
      setIsLeaving(true)
      foldMail()
    } else {
      closeMail(mail.id)
    }
  }

  const { discard, keepDraft, ...letter } = useComposeMail({
    mail,
    mailboxes,
    onSent: leave,
  })

  function keep() {
    if (!letter.isBlank) {
      void keepDraft()
      toast.success(t("kept"))
    }
    leave()
  }

  function fold() {
    if (letter.isBlank) {
      leave()
      return
    }
    void keepDraft()
    foldMail()
  }

  return (
    <>
      {!isActive && !isLeaving && (
        <FoldedMail
          values={letter.values}
          draftStatus={letter.draftStatus}
          isPending={letter.isPending}
          workspace={workspace}
          onResume={() => resumeMail(mail.id)}
          onClose={keep}
        />
      )}
      <Dialog
        open={isActive}
        onOpenChange={(isOpen) => {
          if (!isOpen) fold()
        }}
        onOpenChangeComplete={(isOpen) => {
          if (!isOpen && isLeaving) closeMail(mail.id)
        }}
      >
        <DialogContent
          showCloseButton={false}
          initialFocus={() =>
            letter.values.to.length > 0
              ? (letter.editor?.view.dom ?? true)
              : document.getElementById(recipientsId)
          }
          className="top-0 flex h-svh max-w-full translate-y-0 flex-col gap-0 overflow-hidden rounded-none p-0 duration-200 sm:top-[7svh] sm:h-[min(42rem,86svh)] sm:max-w-3xl sm:rounded-md data-open:slide-in-from-bottom-4 data-closed:slide-out-to-bottom-4"
        >
          <ComposeMailForm
            {...letter}
            recipientsId={recipientsId}
            mailboxes={mailboxes}
            workspace={workspace}
            onFold={fold}
            onClose={keep}
            onDiscard={() => {
              void discard()
              leave()
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
