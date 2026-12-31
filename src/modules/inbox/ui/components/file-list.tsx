"use client"

import { useState } from "react"
import { DownloadIcon } from "lucide-react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { mailFileUrl } from "@/lib/mail-file-url"
import { cn } from "@/lib/utils"
import type { MailFile } from "@/modules/inbox/@types"
import {
  MESSAGES_API_ROUTE,
  PREVIEWED_IMAGE_TYPES,
} from "@/modules/inbox/constants/reading"
import { useFileSize } from "@/modules/inbox/hooks/use-file-size"
import { FILE_CHIP_CLASS_NAME, FileLabel } from "./file-chip"

type FileListProps = {
  files: MailFile[]
  label: string
}

const PREVIEW_WIDTH = 1200

const PREVIEW_HEIGHT = 900

const LINK_CLASS_NAME = cn(
  FILE_CHIP_CLASS_NAME,
  "cursor-pointer transition-colors hover:bg-foreground/10"
)

function urlOf({ mailId, partId }: MailFile) {
  return mailFileUrl(MESSAGES_API_ROUTE, mailId, partId)
}

export function FileList({ files, label }: FileListProps) {
  const t = useTranslations("inbox.reading")
  const formatSize = useFileSize()
  const [previewed, setPreviewed] = useState<MailFile>()
  const [isPreviewing, setIsPreviewing] = useState(false)

  return (
    <>
      <ul aria-label={label} className="flex flex-wrap gap-2">
        {files.map((file) => (
          <li key={`${file.mailId} ${file.partId}`} className="max-w-full">
            {PREVIEWED_IMAGE_TYPES.includes(file.mimeType.toLowerCase()) ? (
              <button
                type="button"
                className={LINK_CLASS_NAME}
                onClick={() => {
                  setPreviewed(file)
                  setIsPreviewing(true)
                }}
              >
                <FileLabel name={file.name} size={file.size} />
              </button>
            ) : (
              <a
                href={`${urlOf(file)}?download`}
                download={file.name}
                title={t("download", { name: file.name })}
                className={LINK_CLASS_NAME}
              >
                <FileLabel name={file.name} size={file.size} />
              </a>
            )}
          </li>
        ))}
      </ul>
      <Dialog open={isPreviewing} onOpenChange={setIsPreviewing}>
        <DialogContent className="flex max-h-[90svh] flex-col rounded-md sm:max-w-4xl">
          {previewed && (
            <>
              <DialogHeader className="pr-8">
                <DialogTitle className="truncate">{previewed.name}</DialogTitle>
                <DialogDescription>
                  {formatSize(previewed.size)}
                </DialogDescription>
              </DialogHeader>
              <div className="flex min-h-40 flex-1 items-center justify-center overflow-auto rounded-md bg-muted">
                <Image
                  src={urlOf(previewed)}
                  alt={previewed.name}
                  width={PREVIEW_WIDTH}
                  height={PREVIEW_HEIGHT}
                  unoptimized
                  className="h-auto max-h-[70svh] w-auto max-w-full object-contain"
                />
              </div>
              <a
                href={`${urlOf(previewed)}?download`}
                download={previewed.name}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "self-end rounded-md"
                )}
              >
                <DownloadIcon data-icon="inline-start" />
                {t("downloadFile")}
              </a>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
