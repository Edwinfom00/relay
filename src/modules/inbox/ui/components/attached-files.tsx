import { useTranslations } from "next-intl"
import type { MailFile } from "@/modules/inbox/@types"
import { RemovableFile } from "./removable-file"
import { ReplyStrip } from "./reply-strip"

type AttachedFilesProps = {
  files: File[]
  forwardedFiles?: MailFile[]
  onRemove: (file: File) => void
  onRemoveForwarded?: (file: MailFile) => void
}

export function AttachedFiles({
  files,
  forwardedFiles = [],
  onRemove,
  onRemoveForwarded,
}: AttachedFilesProps) {
  const t = useTranslations("inbox")
  if (files.length + forwardedFiles.length === 0) return null

  return (
    <ReplyStrip className="flex flex-col gap-2">
      <ul aria-label={t("marks.attachments")} className="flex flex-wrap gap-2">
        {forwardedFiles.map((file) => (
          <RemovableFile
            key={file.partId}
            name={file.name}
            size={file.size}
            onRemove={() => onRemoveForwarded?.(file)}
          />
        ))}
        {files.map((file, index) => (
          <RemovableFile
            key={`${index} ${file.name}`}
            name={file.name}
            size={file.size}
            onRemove={() => onRemove(file)}
          />
        ))}
      </ul>
      {files.length > 0 && (
        <p className="app-meta text-muted-foreground">
          {t("reply.draft.filesNotSaved")}
        </p>
      )}
    </ReplyStrip>
  )
}
