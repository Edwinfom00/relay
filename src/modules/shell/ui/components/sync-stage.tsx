"use client"

import { useState } from "react"
import Link from "next/link"
import { useFormatter, useTranslations } from "next-intl"
import { SortingLine } from "@/components/shared/sorting-line"
import { buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  SORTING_LINES,
  STOPPED_STATUSES,
  type ImportState,
} from "@/lib/sorting-line"
import { cn } from "@/lib/utils"
import { RECONNECT_ROUTE, RESUME_SYNC_ROUTE } from "@/modules/shell/constants"
import { useSyncState } from "@/modules/shell/hooks/use-sync-state"
import { SyncRing } from "./sync-ring"

type SyncStageProps = {
  workspaceId: string
  initialState: ImportState
}

export function SyncStage({ workspaceId, initialState }: SyncStageProps) {
  const t = useTranslations("shell.sync")
  const format = useFormatter()
  const [isOpen, setIsOpen] = useState(false)
  const { state, isVisible } = useSyncState(workspaceId, initialState)
  const { status, address, copiedMessages, totalMessages } = state
  const isStopped = STOPPED_STATUSES.includes(status)
  const ratio =
    totalMessages > 0 ? Math.min(copiedMessages / totalMessages, 1) : 0
  const label = t(`status.${status}`)

  if (!isVisible && !isOpen) return null

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        aria-label={`${label}. ${t("open")}`}
        title={label}
        className="flex h-9 w-full min-w-0 shrink-0 items-center gap-2 rounded-md px-1.5 text-left outline-none transition-colors group-data-[collapsible=icon]:w-9 hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
      >
        <SyncRing
          percent={ratio * 100}
          isMoving={SORTING_LINES[status].isMoving}
          isStopped={isStopped}
        />
        <span
          key={status}
          className="app-item min-w-0 flex-1 truncate group-data-[collapsible=icon]:hidden motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in"
        >
          {label}
        </span>
        {ratio > 0 && ratio < 1 && (
          <span className="app-meta pr-0.5 text-muted-foreground tabular-nums group-data-[collapsible=icon]:hidden">
            {format.number(ratio, {
              style: "percent",
              maximumFractionDigits: 0,
            })}
          </span>
        )}
      </DialogTrigger>
      <DialogContent className="flex max-h-[calc(100svh-2rem)] flex-col gap-0 overflow-hidden rounded-md p-0 sm:max-w-2xl">
        <DialogHeader className="items-center gap-1.5 px-12 pt-8 pb-7 text-center">
          <DialogTitle className="app-title">{label}</DialogTitle>
          <DialogDescription className="app-body">
            {isStopped ? address : t("hint")}
          </DialogDescription>
          {isStopped && (
            <Link
              href={
                status === "accessLost" ? RECONNECT_ROUTE : RESUME_SYNC_ROUTE
              }
              className={cn(
                buttonVariants({ variant: "secondary" }),
                "mt-2 rounded-md"
              )}
            >
              {status === "accessLost" ? t("reconnect") : t("resume")}
            </Link>
          )}
        </DialogHeader>
        <SortingLine state={state} isCompact />
      </DialogContent>
    </Dialog>
  )
}
