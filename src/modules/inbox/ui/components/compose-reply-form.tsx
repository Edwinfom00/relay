"use client"

import { useRef } from "react"
import { EditorContent } from "@tiptap/react"
import {
  ChevronDownIcon,
  EyeIcon,
  PaperclipIcon,
  PencilIcon,
  SendIcon,
  Trash2Icon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { RichTextToolbar } from "@/components/shared/rich-text-toolbar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { FieldError } from "@/components/ui/field"
import { cn } from "@/lib/utils"
import type { MailContact, ReplyMode } from "@/modules/inbox/@types"
import { REPLY_MODES } from "@/modules/inbox/constants/reading"
import { REPLY_ICONS } from "@/modules/inbox/constants/reading-icons"
import type { ComposeReplyControls } from "@/modules/inbox/hooks/use-compose-reply"
import { useTrustedSender } from "@/modules/inbox/hooks/use-trusted-senders"
import { MailFrame } from "./mail-frame"
import { PanelButton } from "./panel-button"
import { RecipientsInput } from "./recipients-input"
import { RemovableFile } from "./removable-file"

type ComposeReplyFormProps = Omit<ComposeReplyControls, "discard"> & {
  id: string
  mode: ReplyMode
  address: string
  answered: MailContact
  people: MailContact[]
  onModeChange: (mode: ReplyMode) => void
  onDiscard: () => void
}

const COPY_FIELDS = ["cc", "bcc"] as const

export function ComposeReplyForm({
  id,
  mode,
  address,
  answered,
  people,
  onModeChange,
  onDiscard,
  form,
  values,
  editor,
  insertImages,
  files,
  forwardedFiles,
  draftStatus,
  isPreviewing,
  hasCopies,
  previewHtml,
  isPreviewDesigned,
  showCopies,
  togglePreview,
  changeRecipients,
  changeQuote,
  addFiles,
  removeFile,
  removeForwardedFile,
  onSubmit,
}: ComposeReplyFormProps) {
  const t = useTranslations("inbox")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { isTrusted } = useTrustedSender(answered.address)
  const { errors } = form.formState
  const names = new Map(people.map((person) => [person.address, person.name]))
  const ModeIcon = REPLY_ICONS[mode]
  const messages = [
    errors.to,
    ...(Array.isArray(errors.to) ? errors.to : []),
    ...(Array.isArray(errors.cc) ? errors.cc : []),
    ...(Array.isArray(errors.bcc) ? errors.bcc : []),
    errors.to?.root,
    errors.cc,
    errors.bcc,
    errors.subject,
    errors.text,
  ].flatMap((error) => (error?.message ? [error.message] : []))

  return (
    <form
      noValidate
      aria-label={t(`reply.modes.${mode}`)}
      onSubmit={onSubmit}
      onKeyDown={(event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
          event.preventDefault()
          void onSubmit()
        }
      }}
      className="flex flex-col divide-y overflow-hidden rounded-md border bg-background focus-within:border-foreground/30 dark:bg-popover"
    >
      <div className="flex items-center gap-2 py-1.5 pr-2 pl-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="sm"
                aria-label={t("reply.mode")}
                className="rounded-md"
              />
            }
          >
            <ModeIcon data-icon="inline-start" />
            {t(`reply.modes.${mode}`)}
            <ChevronDownIcon data-icon="inline-end" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44 rounded-md">
            <DropdownMenuRadioGroup
              value={mode}
              onValueChange={(next) => onModeChange(next as ReplyMode)}
            >
              {REPLY_MODES.map((option) => (
                <DropdownMenuRadioItem key={option} value={option}>
                  {t(`reply.modes.${option}`)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <span className="app-meta min-w-0 flex-1 truncate text-right text-muted-foreground">
          {t("reply.from", { address })}
        </span>
      </div>
      <RecipientsInput
        id={`${id}-to`}
        label={t("reply.to")}
        addresses={values.to}
        names={names}
        isInvalid={!!errors.to}
        onChange={(addresses) => changeRecipients("to", addresses)}
      >
        {!hasCopies && (
          <Button
            variant="ghost"
            size="xs"
            className="rounded-md text-muted-foreground"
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
            id={`${id}-${field}`}
            label={t(`reply.${field}`)}
            addresses={values[field]}
            names={names}
            isInvalid={!!errors[field]}
            onChange={(addresses) => changeRecipients(field, addresses)}
          />
        ))}
      <input
        aria-label={t("reply.subject")}
        aria-invalid={!!errors.subject}
        placeholder={t("reply.subject")}
        className="app-body h-9 w-full bg-transparent px-4 font-medium outline-none placeholder:text-muted-foreground"
        {...form.register("subject")}
      />
      {editor && !isPreviewing && (
        <div className="px-2 py-1">
          <RichTextToolbar editor={editor} onInsertImages={insertImages} />
        </div>
      )}
      <div className="max-h-[50svh] overflow-y-auto">
        <div hidden={isPreviewing}>
          <EditorContent editor={editor} />
        </div>
        {isPreviewing && (
          <div className="min-h-32 px-4 py-3">
            <MailFrame
              title={t("reply.preview")}
              html={previewHtml}
              isDesigned={isPreviewDesigned}
              showsRemoteImages={isTrusted}
              showsHistory
            />
          </div>
        )}
      </div>
      {(files.length > 0 || forwardedFiles.length > 0) && (
        <ul
          aria-label={t("marks.attachments")}
          className="flex flex-wrap gap-2 px-4 py-2.5"
        >
          {forwardedFiles.map((file) => (
            <RemovableFile
              key={file.partId}
              name={file.name}
              size={file.size}
              onRemove={() => removeForwardedFile(file)}
            />
          ))}
          {files.map((file, index) => (
            <RemovableFile
              key={`${index} ${file.name}`}
              name={file.name}
              size={file.size}
              onRemove={() => removeFile(file)}
            />
          ))}
        </ul>
      )}
      {files.length > 0 && (
        <p className="app-meta px-4 py-2 text-muted-foreground">
          {t("reply.draft.filesNotSaved")}
        </p>
      )}
      {messages.length > 0 && (
        <div className="px-4 py-2">
          <FieldError
            errors={messages.map((message) => ({
              message: t(message as "errors.replyEmpty"),
            }))}
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1 px-2 py-2">
        <Button type="submit" size="sm" className="mr-1 rounded-md">
          <SendIcon data-icon="inline-start" />
          {t("reply.send")}
        </Button>
        <PanelButton
          label={t("reply.attach")}
          onClick={() => fileInputRef.current?.click()}
        >
          <PaperclipIcon />
        </PanelButton>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          hidden
          onChange={(event) => {
            addFiles(event.target.files)
            event.target.value = ""
          }}
        />
        <Button
          variant="ghost"
          size="sm"
          aria-pressed={isPreviewing}
          className="rounded-md text-muted-foreground"
          onClick={togglePreview}
        >
          {isPreviewing ? (
            <PencilIcon data-icon="inline-start" />
          ) : (
            <EyeIcon data-icon="inline-start" />
          )}
          {isPreviewing ? t("reply.edit") : t("reply.preview")}
        </Button>
        {mode !== "forward" && (
          <label className="app-item ml-1 flex cursor-pointer items-center gap-2 text-muted-foreground">
            <Checkbox
              checked={values.quotesOriginal}
              onCheckedChange={changeQuote}
            />
            {t("reply.quoteOriginal")}
          </label>
        )}
        <span
          role="status"
          className={cn(
            "app-meta ml-auto px-1 text-muted-foreground",
            (draftStatus === "failed" || draftStatus === "tooLarge") &&
              "text-destructive"
          )}
        >
          {draftStatus !== "idle" && t(`reply.draft.${draftStatus}`)}
        </span>
        <PanelButton
          label={t("reply.discard")}
          className="hover:text-destructive"
          onClick={onDiscard}
        >
          <Trash2Icon />
        </PanelButton>
      </div>
    </form>
  )
}
