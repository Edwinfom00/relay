"use client"

import { useTransition } from "react"
import { usePathname } from "next/navigation"
import { toast } from "sonner"
import { folderRoute } from "@/lib/mail-sections"
import { useInboxMessage } from "@/modules/inbox/hooks/use-inbox-message"
import { deleteRelayFolderAction } from "@/modules/inbox/server/actions"

export function useDeleteFolder(folderId: string, onDone: () => void) {
  const pathname = usePathname()
  const translate = useInboxMessage()
  const [isPending, startTransition] = useTransition()

  function deleteFolder() {
    startTransition(async () => {
      try {
        const result = await deleteRelayFolderAction({
          folderId,
          isShown: pathname === folderRoute(folderId),
        })
        if (result && !result.ok) toast.error(translate(result.message))
      } finally {
        onDone()
      }
    })
  }

  return { deleteFolder, isPending }
}
