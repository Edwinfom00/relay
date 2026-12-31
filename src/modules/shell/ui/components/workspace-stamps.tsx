"use client"

import { CheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { WorkspaceAvatar } from "@/components/shared/workspace-avatar"
import { useSidebar } from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import type { ShellWorkspace } from "@/modules/shell/@types"
import { VISIBLE_STAMPS_MAX } from "@/modules/shell/constants"
import { SetupMenu } from "./setup-menu"

type WorkspaceStampsProps = {
  workspaces: ShellWorkspace[]
  selectedId: string
  onSelect: (workspaceId: string) => void
}

function pickVisible(workspaces: ShellWorkspace[], selectedId: string) {
  const visible = workspaces.slice(0, VISIBLE_STAMPS_MAX)
  if (visible.some(({ id }) => id === selectedId)) return visible
  return [
    ...visible.slice(0, -1),
    ...workspaces.filter(({ id }) => id === selectedId),
  ]
}

export function WorkspaceStamps({
  workspaces,
  selectedId,
  onSelect,
}: WorkspaceStampsProps) {
  const t = useTranslations("shell.workspaces")
  const { isMobile } = useSidebar()

  return (
    <div
      role="group"
      aria-label={t("label")}
      className="flex min-w-0 flex-1 items-center gap-1.5 group-data-[collapsible=icon]:hidden"
    >
      {pickVisible(workspaces, selectedId).map(({ id, name, logo }) => {
        const isSelected = id === selectedId
        return (
          <Tooltip key={id}>
            <TooltipTrigger
              aria-label={name}
              aria-pressed={isSelected}
              onClick={() => onSelect(id)}
              className={cn(
                "relative shrink-0 rounded-md outline-none transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
                !isSelected &&
                  "opacity-55 hover:-translate-y-0.5 hover:opacity-100 focus-visible:opacity-100"
              )}
            >
              <WorkspaceAvatar name={name} logo={logo} className="size-9" />
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full bg-secondary text-secondary-foreground ring-2 ring-sidebar motion-safe:animate-stamp-press"
                >
                  <CheckIcon className="size-2.5" strokeWidth={3.5} />
                </span>
              )}
            </TooltipTrigger>
            <TooltipContent side="bottom" hidden={isMobile}>
              {name}
            </TooltipContent>
          </Tooltip>
        )
      })}
      <SetupMenu />
    </div>
  )
}
