"use client"

import { ChevronRightIcon, MailIcon, Minimize2Icon } from "lucide-react"
import { useTranslations } from "next-intl"
import { ComposerInput } from "@/components/shared/composer-input"
import { ComposerPicker } from "@/components/shared/composer-picker"
import { Button } from "@/components/ui/button"
import type {
  MailContact,
  ReplyMode,
  WorkspaceStamp,
} from "@/modules/inbox/@types"
import { REPLY_MODES } from "@/modules/inbox/constants/reading"
import { REPLY_ICONS } from "@/modules/inbox/constants/reading-icons"
import type { ComposeReplyControls } from "@/modules/inbox/hooks/use-compose-reply"
import { PanelButton } from "./panel-button"
import { RecipientsInput } from "./recipients-input"
import { ReplyStamp } from "./reply-stamp"

type ReplyEnvelopeProps = Pick<
  ComposeReplyControls,
  | "form"
  | "values"
  | "isReady"
  | "hasCopies"
  | "showCopies"
  | "changeRecipients"
> & {
  id: string
  mode: ReplyMode
  address: string
  workspace: WorkspaceStamp
  people: MailContact[]
  onModeChange: (mode: ReplyMode) => void
  onFold: () => void
}

const COPY_FIELDS = ["cc", "bcc"] as const

export function ReplyEnvelope({
  id,
  mode,
  address,
  workspace,
  people,
  form,
  values,
  isReady,
  hasCopies,
  showCopies,
  changeRecipients,
  onModeChange,
  onFold,
}: ReplyEnvelopeProps) {
  const t = useTranslations("inbox.reply")
  const { errors } = form.formState
  const contacts = new Map(people.map((person) => [person.address, person]))

  return (
    <div className="flex shrink-0 flex-col gap-3 px-4 pt-3">
      <div className="flex min-w-0 items-center gap-1.5">
        <span
          title={t("from", { address })}
          className="app-item flex h-7 min-w-0 items-center gap-1.5 rounded-md border bg-muted/40 pr-2.5 pl-1.5"
        >
          <MailIcon aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="sr-only">{t("from", { address })}</span>
          <span aria-hidden="true" className="truncate">
            {address}
          </span>
        </span>
        <ChevronRightIcon
          aria-hidden="true"
          className="size-3.5 shrink-0 text-muted-foreground"
        />
        <div className="shrink-0">
          <ComposerPicker
            label={t("mode")}
            placeholder={t("mode")}
            options={REPLY_MODES.map((option) => {
              const Icon = REPLY_ICONS[option]
              return {
                value: option,
                label: t(`modes.${option}`),
                icon: <Icon aria-hidden="true" />,
              }
            })}
            selected={mode}
            disabled={false}
            onSelect={onModeChange}
          />
        </div>
        <PanelButton
          label={t("fold")}
          shortcut="Esc"
          size="icon-sm"
          className="ml-auto"
          onClick={onFold}
        >
          <Minimize2Icon />
        </PanelButton>
      </div>
      <div className="flex items-start gap-4 px-1">
        <ReplyStamp workspace={workspace} isReady={isReady} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <ComposerInput
            isTitle
            aria-label={t("subject")}
            aria-invalid={!!errors.subject}
            placeholder={t("subject")}
            className="h-8 text-ellipsis"
            {...form.register("subject")}
          />
          <RecipientsInput
            id={`${id}-to`}
            label={t("to")}
            workspaceId={workspace.id}
            addresses={values.to}
            contacts={contacts}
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
                {t("addCopies")}
              </Button>
            )}
          </RecipientsInput>
          {hasCopies &&
            COPY_FIELDS.map((field) => (
              <RecipientsInput
                key={field}
                id={`${id}-${field}`}
                label={t(field)}
                workspaceId={workspace.id}
                addresses={values[field]}
                contacts={contacts}
                isInvalid={!!errors[field]}
                onChange={(addresses) => changeRecipients(field, addresses)}
              />
            ))}
        </div>
      </div>
    </div>
  )
}
