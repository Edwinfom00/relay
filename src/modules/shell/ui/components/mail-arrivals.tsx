"use client"

import type { Shell } from "@/modules/shell/@types"
import { useMailArrivals } from "@/modules/shell/hooks/use-mail-arrivals"

type MailArrivalsProps = Pick<Shell, "workspaces" | "activeWorkspaceId">

export function MailArrivals({
  workspaces,
  activeWorkspaceId,
}: MailArrivalsProps) {
  useMailArrivals(workspaces, activeWorkspaceId)
  return null
}
