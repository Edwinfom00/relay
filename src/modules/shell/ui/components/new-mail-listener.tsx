"use client"

import { useNewMail } from "@/modules/shell/hooks/use-new-mail"

type NewMailListenerProps = {
  workspaceId: string
  initialChange: number
}

export function NewMailListener({
  workspaceId,
  initialChange,
}: NewMailListenerProps) {
  useNewMail(workspaceId, initialChange)
  return null
}
