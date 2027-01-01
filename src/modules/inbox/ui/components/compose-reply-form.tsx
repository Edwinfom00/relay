"use client"

import { useTranslations } from "next-intl"
import { Switch } from "@/components/ui/switch"
import type {
  MailContact,
  ReplyMode,
  WorkspaceStamp,
} from "@/modules/inbox/@types"
import type { ComposeReplyControls } from "@/modules/inbox/hooks/use-compose-reply"
import { useTrustedSender } from "@/modules/inbox/hooks/use-trusted-senders"
import { AttachedFiles } from "./attached-files"
import { LetterEditor } from "./letter-editor"
import { LetterProblems } from "./letter-problems"
import { MailFrame } from "./mail-frame"
import { ReplyDock } from "./reply-dock"
import { ReplyEnvelope } from "./reply-envelope"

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
          <LetterEditor
            editor={editor}
            isFormatting={isFormatting}
            insertImages={insertImages}
          >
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
          </LetterEditor>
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
      <AttachedFiles
        files={files}
        forwardedFiles={forwardedFiles}
        onRemove={removeFile}
        onRemoveForwarded={removeForwardedFile}
      />
      <LetterProblems
        errors={form.formState.errors}
        formError={formError}
        reconnect={reconnect}
        isReconnecting={isReconnecting}
      />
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
    </form>
  )
}
