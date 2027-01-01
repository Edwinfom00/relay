"use client"

import { ChevronRightIcon, Minimize2Icon, XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { ComposerInput } from "@/components/shared/composer-input"
import { ComposerPicker } from "@/components/shared/composer-picker"
import { MailProviderIcon } from "@/components/shared/mail-provider-icon"
import { Button } from "@/components/ui/button"
import { DialogDescription, DialogTitle } from "@/components/ui/dialog"
import type { InboxMailbox, WorkspaceStamp } from "@/modules/inbox/@types"
import type { ComposeMailControls } from "@/modules/inbox/hooks/use-compose-mail"
import { PanelButton } from "./panel-button"
import { QuickContacts } from "./quick-contacts"
import { RecipientsInput } from "./recipients-input"
import { ReplyStamp } from "./reply-stamp"

type MailEnvelopeProps = Pick<
  ComposeMailControls,
  | "form"
  | "values"
  | "isReady"
  | "isBlank"
  | "hasCopies"
  | "showCopies"
  | "changeMailbox"
  | "changeRecipients"
> & {
  recipientsId: string
  mailboxes: InboxMailbox[]
  workspace: WorkspaceStamp
  onFold: () => void
  onClose: () => void
}

const COPY_FIELDS = ["cc", "bcc"] as const

export function MailEnvelope({
  recipientsId,
  mailboxes,
  workspace,
  form,
  values,
  isReady,
  isBlank,
  hasCopies,
  showCopies,
  changeMailbox,
  changeRecipients,
  onFold,
  onClose,
}: MailEnvelopeProps) {
  const t = useTranslations("inbox")
  const { errors } = form.formState
  const hasRecipients =
    values.to.length + values.cc.length + values.bcc.length > 0

  return (
    <div className="flex shrink-0 flex-col gap-4 px-4 pt-3 pb-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <div className="min-w-0">
          <ComposerPicker
            label={t("compose.from")}
            placeholder={t("compose.noMailbox")}
            options={mailboxes.map(({ id, name, address, provider }) => ({
              value: id,
              label: address,
              description: name ?? undefined,
              icon: <MailProviderIcon provider={provider} className="size-4" />,
            }))}
            selected={values.mailboxId || null}
            disabled={mailboxes.length < 2}
            isInvalid={!!errors.mailboxId}
            onSelect={changeMailbox}
          />
        </div>
        <ChevronRightIcon
          aria-hidden="true"
          className="size-3.5 shrink-0 text-muted-foreground"
        />
        <DialogTitle className="app-item shrink-0">
          {t("compose.title")}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {t("compose.description")}
        </DialogDescription>
        <div className="ml-auto flex shrink-0 items-center">
          {!isBlank && (
            <PanelButton
              label={t("compose.fold")}
              shortcut="Esc"
              size="icon-sm"
              onClick={onFold}
            >
              <Minimize2Icon />
            </PanelButton>
          )}
          <PanelButton
            label={isBlank ? t("compose.close") : t("compose.keep")}
            size="icon-sm"
            onClick={onClose}
          >
            <XIcon />
          </PanelButton>
        </div>
      </div>
      <div className="flex items-start gap-4 px-1">
        <ReplyStamp workspace={workspace} isReady={isReady} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <ComposerInput
            isTitle
            aria-label={t("reply.subject")}
            aria-invalid={!!errors.subject}
            placeholder={t("reply.subject")}
            className="h-8 text-ellipsis"
            {...form.register("subject")}
          />
          <RecipientsInput
            id={recipientsId}
            label={t("reply.to")}
            workspaceId={workspace.id}
            addresses={values.to}
            isInvalid={!!errors.to}
            onChange={(addresses) => changeRecipients("to", addresses)}
          >
            {!hasCopies && (
              <Button
                variant="ghost"
                size="xs"
                className="mt-0.5 shrink-0 rounded-md text-muted-foreground"
                onClick={showCopies}
              >
                {t("reply.addCopies")}
              </Button>
            )}
          </RecipientsInput>
          {hasCopies &&
            COPY_FIELDS.map((field) => (
              <RecipientsInput
                key={field}
                id={`${recipientsId}-${field}`}
                label={t(`reply.${field}`)}
                workspaceId={workspace.id}
                addresses={values[field]}
                isInvalid={!!errors[field]}
                onChange={(addresses) => changeRecipients(field, addresses)}
              />
            ))}
          {!hasRecipients && (
            <QuickContacts
              workspaceId={workspace.id}
              onChoose={(address) => changeRecipients("to", [address])}
            />
          )}
        </div>
      </div>
    </div>
  )
}
