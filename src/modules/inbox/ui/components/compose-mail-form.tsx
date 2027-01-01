"use client"

import { useState } from "react"
import { PaperclipIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import type { InboxMailbox, WorkspaceStamp } from "@/modules/inbox/@types"
import type { ComposeMailControls } from "@/modules/inbox/hooks/use-compose-mail"
import { AttachedFiles } from "./attached-files"
import { LetterEditor } from "./letter-editor"
import { LetterProblems } from "./letter-problems"
import { MailEnvelope } from "./mail-envelope"
import { MailFrame } from "./mail-frame"
import { ReplyDock } from "./reply-dock"
import { ReplyStrip } from "./reply-strip"

type ComposeMailFormProps = Omit<
  ComposeMailControls,
  "discard" | "keepDraft"
> & {
  recipientsId: string
  mailboxes: InboxMailbox[]
  workspace: WorkspaceStamp
  onFold: () => void
  onClose: () => void
  onDiscard: () => void
}

function carriesFiles(event: React.DragEvent) {
  return event.dataTransfer.types.includes("Files")
}

export function ComposeMailForm({
  recipientsId,
  mailboxes,
  workspace,
  onFold,
  onClose,
  onDiscard,
  isPending,
  isScheduling,
  schedule,
  formError,
  reconnect,
  isReconnecting,
  form,
  values,
  editor,
  insertImages,
  insertText,
  isReady,
  isBlank,
  asksSubject,
  files,
  draftStatus,
  isPreviewing,
  isFormatting,
  hasCopies,
  showCopies,
  togglePreview,
  toggleFormatting,
  changeMailbox,
  changeRecipients,
  addFiles,
  removeFile,
  onSubmit,
  sendWithoutSubject,
}: ComposeMailFormProps) {
  const t = useTranslations("inbox")
  const [isDropping, setIsDropping] = useState(false)

  return (
    <form
      noValidate
      aria-label={t("compose.title")}
      aria-busy={isPending}
      inert={isPending}
      onSubmit={onSubmit}
      onKeyDown={(event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
          event.preventDefault()
          void onSubmit()
        }
      }}
      onDragOver={(event) => {
        if (!carriesFiles(event)) return
        event.preventDefault()
        setIsDropping(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsDropping(false)
        }
      }}
      onDrop={(event) => {
        setIsDropping(false)
        if (event.defaultPrevented || !carriesFiles(event)) return
        event.preventDefault()
        addFiles(event.dataTransfer.files)
      }}
      className="@container relative flex min-h-0 flex-1 flex-col"
    >
      <MailEnvelope
        recipientsId={recipientsId}
        mailboxes={mailboxes}
        workspace={workspace}
        form={form}
        values={values}
        isReady={isReady}
        isBlank={isBlank}
        hasCopies={hasCopies}
        showCopies={showCopies}
        changeMailbox={changeMailbox}
        changeRecipients={changeRecipients}
        onFold={onFold}
        onClose={onClose}
      />
      <div
        className="flex min-h-32 flex-1 cursor-text flex-col overflow-y-auto pt-1"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            editor?.commands.focus("end")
          }
        }}
      >
        <div hidden={isPreviewing} className="contents [&[hidden]]:hidden">
          <LetterEditor
            editor={editor}
            isFormatting={isFormatting}
            insertImages={insertImages}
          >
            <span aria-hidden="true" className="pointer-events-none flex-1" />
          </LetterEditor>
        </div>
        {isPreviewing && (
          <div className="min-h-32 px-5 py-3">
            <MailFrame
              title={t("reply.preview")}
              html={values.html}
              isDesigned={false}
              showsRemoteImages
              showsHistory
            />
          </div>
        )}
      </div>
      <AttachedFiles files={files} onRemove={removeFile} />
      <LetterProblems
        errors={form.formState.errors}
        formError={formError}
        reconnect={reconnect}
        isReconnecting={isReconnecting}
      />
      {asksSubject && (
        <ReplyStrip className="flex flex-wrap items-center justify-between gap-2">
          <p role="alert" className="app-item">
            {t("compose.subjectMissing")}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="rounded-md"
            onClick={() => void sendWithoutSubject()}
          >
            {t("compose.sendAnyway")}
          </Button>
        </ReplyStrip>
      )}
      <ReplyDock
        isPending={isPending}
        isScheduling={isScheduling}
        schedule={schedule}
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
      {isDropping && (
        <div className="pointer-events-none absolute inset-2 z-10 flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-secondary bg-popover/90 motion-safe:animate-in motion-safe:duration-150 motion-safe:fade-in">
          <PaperclipIcon className="size-5 text-secondary" />
          <p className="app-heading">{t("compose.dropFiles")}</p>
        </div>
      )}
    </form>
  )
}
