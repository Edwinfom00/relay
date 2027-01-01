"use client"

import { useTranslations } from "next-intl"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Spinner } from "@/components/ui/spinner"
import { closeFolderDialog } from "@/hooks/use-folder-dialog"
import { useDeleteFolder } from "@/modules/inbox/hooks/use-delete-folder"

type DeleteFolderDialogProps = {
  isOpen: boolean
  folder: { id: string; name: string }
}

export function DeleteFolderDialog({
  isOpen,
  folder,
}: DeleteFolderDialogProps) {
  const t = useTranslations("inbox.folderForm")
  const { deleteFolder, isPending } = useDeleteFolder(
    folder.id,
    closeFolderDialog
  )

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isPending) closeFolderDialog()
      }}
    >
      <AlertDialogContent className="rounded-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="app-heading wrap-anywhere">
            {t("deleteTitle", { name: folder.name })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("deleteDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="rounded-b-md">
          <AlertDialogCancel disabled={isPending} className="rounded-md">
            {t("cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            className="rounded-md"
            onClick={deleteFolder}
          >
            {isPending && <Spinner data-icon="inline-start" />}
            {isPending ? t("deleting") : t("delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
