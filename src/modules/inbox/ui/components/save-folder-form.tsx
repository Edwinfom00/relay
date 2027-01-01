"use client"

import { MailsIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { ComposerForm } from "@/components/shared/composer-form"
import { ComposerInput } from "@/components/shared/composer-input"
import { ComposerPicker } from "@/components/shared/composer-picker"
import { FormMessage } from "@/components/shared/form-message"
import { MailProviderIcon } from "@/components/shared/mail-provider-icon"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import type { InboxMailbox } from "@/modules/inbox/@types"
import { useFolderPreview } from "@/modules/inbox/hooks/use-folder-preview"
import { useInboxMessage } from "@/modules/inbox/hooks/use-inbox-message"
import type { SaveFolderControls } from "@/modules/inbox/hooks/use-save-folder"
import { FolderArt } from "./folder-art"
import { FolderIconPicker } from "./folder-icon-picker"
import { FolderPreview } from "./folder-preview"
import { FolderRules } from "./folder-rules"

type SaveFolderFormProps = SaveFolderControls & {
  mailboxes: InboxMailbox[]
  isNew: boolean
}

export const FOLDER_NAME_ID = "relay-folder-name"

const SKIPS_INBOX_ID = "relay-folder-skips-inbox"

const EVERY_MAILBOX = "every"

export function SaveFolderForm({
  form,
  values,
  rules,
  addRule,
  removeRule,
  selectIcon,
  selectMailbox,
  setMatchesAnyRule,
  setSkipsInbox,
  onSubmit,
  isPending,
  formError,
  mailboxes,
  isNew,
}: SaveFolderFormProps) {
  const t = useTranslations("inbox")
  const translate = useInboxMessage()
  const preview = useFolderPreview(values, mailboxes)
  const { errors } = form.formState

  return (
    <ComposerForm
      onSubmit={onSubmit}
      isPending={isPending}
      cancelLabel={t("folderForm.cancel")}
      submitLabel={isNew ? t("folderForm.create") : t("folderForm.save")}
      pendingLabel={isNew ? t("folderForm.creating") : t("folderForm.saving")}
      details={<FolderPreview preview={preview} />}
      footnote={
        <>
          <Switch
            id={SKIPS_INBOX_ID}
            size="sm"
            checked={values.skipsInbox}
            disabled={isPending}
            onCheckedChange={setSkipsInbox}
          />
          <Label
            htmlFor={SKIPS_INBOX_ID}
            className="app-meta text-muted-foreground"
          >
            {t("folderForm.skipsInbox")}
          </Label>
        </>
      }
    >
      <FormMessage message={translate(formError)} />
      <div className="flex items-center gap-4">
        <FolderArt icon={values.icon} letters={preview.threads.length} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Field data-invalid={!!errors.name} className="gap-1">
            <FieldLabel htmlFor={FOLDER_NAME_ID} className="sr-only">
              {t("folderForm.nameLabel")}
            </FieldLabel>
            <ComposerInput
              isTitle
              id={FOLDER_NAME_ID}
              placeholder={t("folderForm.nameLabel")}
              aria-invalid={!!errors.name}
              disabled={isPending}
              {...form.register("name")}
            />
            <FieldError errors={[{ message: translate(errors.name?.message) }]} />
          </Field>
          <FolderIconPicker
            selected={values.icon}
            disabled={isPending}
            onSelect={selectIcon}
          />
        </div>
      </div>
      <FolderRules
        form={form}
        values={values}
        rules={rules}
        addRule={addRule}
        removeRule={removeRule}
        setMatchesAnyRule={setMatchesAnyRule}
        isPending={isPending}
      />
      {mailboxes.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="app-item">{t("folderForm.mailboxLabel")}</span>
          <ComposerPicker
            label={t("folderForm.mailboxLabel")}
            placeholder={t("filters.everyMailbox")}
            options={[
              {
                value: EVERY_MAILBOX,
                label: t("filters.everyMailbox"),
                icon: <MailsIcon className="size-4" />,
              },
              ...mailboxes.map(({ id, name, address, provider }) => ({
                value: id,
                label: address,
                description: name ?? undefined,
                icon: <MailProviderIcon provider={provider} className="size-4" />,
              })),
            ]}
            selected={values.mailboxId || EVERY_MAILBOX}
            disabled={isPending}
            onSelect={(mailboxId) =>
              selectMailbox(mailboxId === EVERY_MAILBOX ? "" : mailboxId)
            }
          />
        </div>
      )}
    </ComposerForm>
  )
}
