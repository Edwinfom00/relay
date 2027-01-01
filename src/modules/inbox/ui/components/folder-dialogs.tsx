"use client"

import { useEffect, useState } from "react"
import {
  closeFolderDialog,
  openFolderDialog,
  useFolderDialog,
} from "@/hooks/use-folder-dialog"
import { useShortcuts } from "@/hooks/use-shortcuts"
import { NEW_FOLDER_KEY } from "@/lib/mail-folders"
import type { InboxMailbox } from "@/modules/inbox/@types"
import type { EditedFolder } from "@/modules/inbox/hooks/use-save-folder"
import { DeleteFolderDialog } from "./delete-folder-dialog"
import { SaveFolderDialog } from "./save-folder-dialog"

type FolderDialogsProps = {
  mailboxes: InboxMailbox[]
  folders: EditedFolder[]
}

export function FolderDialogs({ mailboxes, folders }: FolderDialogsProps) {
  const { request, isOpen, openings } = useFolderDialog()
  const [closedOpening, setClosedOpening] = useState(0)

  useEffect(() => closeFolderDialog, [])

  useShortcuts({
    [NEW_FOLDER_KEY]:
      mailboxes.length > 0
        ? () => openFolderDialog({ kind: "create" })
        : undefined,
  })

  if (!request || closedOpening === openings) return null

  if (request.kind === "create") {
    return (
      <SaveFolderDialog
        key={openings}
        isOpen={isOpen}
        sender={request.sender}
        mailboxes={mailboxes}
        onClosed={() => setClosedOpening(openings)}
      />
    )
  }

  const folder = folders.find(({ id }) => id === request.folderId)
  if (!folder) return null
  if (request.kind === "delete") {
    return <DeleteFolderDialog key={openings} isOpen={isOpen} folder={folder} />
  }
  return (
    <SaveFolderDialog
      key={openings}
      isOpen={isOpen}
      folder={folder}
      mailboxes={mailboxes}
      onClosed={() => setClosedOpening(openings)}
    />
  )
}
