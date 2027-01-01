"use client"

import { EditorContent } from "@tiptap/react"
import { useTranslations } from "next-intl"
import { FormMessage } from "@/components/shared/form-message"
import { RichTextToolbar } from "@/components/shared/rich-text-toolbar"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import type {
  MailContact,
  ReplyMode,
  WorkspaceStamp,
} from "@/modules/inbox/@types"
import type { ComposeReplyControls } from "@/modules/inbox/hooks/use-compose-reply"
import { useTrustedSender } from "@/modules/inbox/hooks/use-trusted-senders"
import { MailFrame } from "./mail-frame"
import { RemovableFile } from "./removable-file"
import { ReplyDock } from "./reply-dock"
import { ReplyEnvelope } from "./reply-envelope"
import { ReplyStrip } from "./reply-strip"

type ComposeReplyFormProps = Omit<ComposeReplyControls, "discard"> & {
  id: string
  mode: ReplyMode
  address: string
  workspace: WorkspaceStamp
  answered: MailContact
  people: MailContact[]
  onModeChange: (mode: ReplyMode) => void
  onFold: () => void
  onDiscard: () => void
}

export function ComposeReplyForm({
  id,
  mode,
  address,
  workspace,
  answered,
  people,
  onModeChange,
  onFold,
  onDiscard,
  isPending,
  formError,
  reconnect,
  isReconnecting,
  form,
  values,
  editor,
  insertImages,
  insertText,
  isReady,
  files,
  forwardedFiles,
  draftStatus,
  isPreviewing,
  isFormatting,
  hasCopies,
  previewHtml,
  isPreviewDesigned,
  showCopies,
  togglePreview,
  toggleFormatting,
  changeRecipients,
  changeQuote,
  addFiles,
  removeFile,
  removeForwardedFile,
  onSubmit,
}: ComposeReplyFormProps) {
  const t = useTranslations("inbox")
  const { isTrusted } = useTrustedSender(answered.address)
  const { errors } = form.formState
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
      aria-busy={isPending}
      inert={isPending}
      onSubmit={onSubmit}
      onKeyDown={(event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
          event.preventDefault()
          void onSubmit()
        }
        if (
          event.key === "Escape" &&
          event.currentTarget.contains(event.target as Node)
        ) {
          event.preventDefault()
          onFold()
        }
      }}
      className="@container flex max-h-[min(38rem,70svh)] flex-col overflow-hidden rounded-md border bg-background shadow-lg transition-colors focus-within:border-foreground/30 dark:bg-popover"
    >
      <ReplyEnvelope
        id={id}
        mode={mode}
        address={address}
        workspace={workspace}
        people={people}
        form={form}
        values={values}
        isReady={isReady}
        hasCopies={hasCopies}
        showCopies={showCopies}
        changeRecipients={changeRecipients}
        onModeChange={onModeChange}
        onFold={onFold}
      />
      <div className="min-h-24 flex-1 pt-1 overflow-y-auto">
        <div hidden={isPreviewing}>
          <EditorContent editor={editor} />
          {mode !== "forward" && (
            <label className="app-item mx-5 mb-3 flex h-7 w-fit cursor-pointer items-center gap-2 rounded-md border bg-muted/40 px-2.5 hover:bg-muted">
              <Switch
                size="sm"
                checked={values.quotesOriginal}
                onCheckedChange={changeQuote}
              />
              {t("reply.quoteOriginal")}
            </label>
          )}
          {editor && isFormatting && (
            <div className="sticky bottom-2 mx-auto mb-2 w-fit max-w-[calc(100%-1.5rem)] overflow-x-auto rounded-md border bg-popover p-1 shadow-md motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-bottom-2 *:flex-nowrap">
              <RichTextToolbar editor={editor} onInsertImages={insertImages} />
            </div>
          )}
        </div>
        {isPreviewing && (
          <div className="min-h-32 px-5 py-3">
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
        <ReplyStrip className="flex flex-col gap-2">
          <ul
            aria-label={t("marks.attachments")}
            className="flex flex-wrap gap-2"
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
          {files.length > 0 && (
            <p className="app-meta text-muted-foreground">
              {t("reply.draft.filesNotSaved")}
            </p>
          )}
        </ReplyStrip>
      )}
      {messages.length > 0 && (
        <ReplyStrip>
          <FieldError
            errors={messages.map((message) => ({
              message: t(message as "errors.replyEmpty"),
            }))}
          />
        </ReplyStrip>
      )}
      {formError && (
        <ReplyStrip className="flex flex-col items-start gap-2">
          <FormMessage message={t(formError)} />
          {reconnect && (
            <Button
              variant="outline"
              size="sm"
              disabled={isReconnecting}
              className="rounded-md"
              onClick={reconnect}
            >
              {t("reading.approve")}
            </Button>
          )}
        </ReplyStrip>
      )}
      <ReplyDock
        isPending={isPending}
        editor={editor}
        insertText={insertText}
        isReady={isReady}
        isPreviewing={isPreviewing}
        isFormatting={isFormatting}
        draftStatus={draftStatus}
        togglePreview={togglePreview}
        toggleFormatting={toggleFormatting}
        addFiles={addFiles}
        onDiscard={onDiscard}
      />
    </form>
  )
}
