"use client"

import { FolderIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { ComposerDialog } from "@/components/shared/composer-dialog"
import { closeFolderDialog } from "@/hooks/use-folder-dialog"
import { folderRoute } from "@/lib/mail-sections"
import type { InboxMailbox } from "@/modules/inbox/@types"
import {
  useSaveFolder,
  type EditedFolder,
} from "@/modules/inbox/hooks/use-save-folder"
import { FOLDER_NAME_ID, SaveFolderForm } from "./save-folder-form"

type SaveFolderDialogProps = {
  isOpen: boolean
  folder?: EditedFolder
  sender?: { name: string; address: string }
  mailboxes: InboxMailbox[]
  onClosed: () => void
}

export function SaveFolderDialog({
  isOpen,
  folder,
  sender,
  mailboxes,
  onClosed,
}: SaveFolderDialogProps) {
  const t = useTranslations("inbox.folderForm")
  const router = useRouter()
  const saving = useSaveFolder({
    folder,
    sender,
    onSaved: (folderId) => {
      closeFolderDialog()
      if (folder) toast.success(t("saved"))
      else router.push(folderRoute(folderId))
    },
  })

  return (
    <ComposerDialog
      isOpen={isOpen}
      isPending={saving.isPending}
      context={
        <>
          <FolderIcon aria-hidden="true" className="size-3.5 shrink-0" />
          {t("context")}
        </>
      }
      title={folder ? t("editTitle") : t("newTitle")}
      description={t("description")}
      closeLabel={t("close")}
      focusId={FOLDER_NAME_ID}
      onClose={closeFolderDialog}
      onClosed={onClosed}
    >
      <SaveFolderForm {...saving} mailboxes={mailboxes} isNew={!folder} />
    </ComposerDialog>
  )
}
