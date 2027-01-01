import { getFolderDialogs } from "@/modules/inbox/server/queries"
import { FolderDialogs } from "@/modules/inbox/ui/components/folder-dialogs"

export async function FolderDialogsView() {
  const dialogs = await getFolderDialogs()
  if (!dialogs) return null
  const { workspaceId, mailboxes, folders } = dialogs
  return (
    <FolderDialogs key={workspaceId} mailboxes={mailboxes} folders={folders} />
  )
}
