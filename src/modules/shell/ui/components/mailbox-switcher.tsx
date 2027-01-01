"use client"

import { CheckIcon, PlusIcon } from "lucide-react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { MailboxTile } from "@/components/shared/mailbox-tile"
import { useSidebar } from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { sectionRoute, type MailSection } from "@/lib/mail-sections"
import { cn } from "@/lib/utils"
import { showSetup } from "@/lib/workspace-setup"
import type { Shell, ShellMailbox } from "@/modules/shell/@types"

type MailboxSwitcherProps = Pick<Shell, "mailboxes" | "mailboxCounts"> & {
  selected?: ShellMailbox
  section: MailSection
}

const TILE_CLASS_NAME =
  "relative flex shrink-0 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

export function MailboxSwitcher({
  mailboxes,
  mailboxCounts,
  selected,
  section,
}: MailboxSwitcherProps) {
  const t = useTranslations("shell.mailboxes")
  const { state, isMobile, setOpenMobile } = useSidebar()
  const isIconOnly = state === "collapsed" && !isMobile
  const unreadTotal = mailboxes.reduce(
    (total, { id }) => total + (mailboxCounts[id]?.inbox ?? 0),
    0
  )
  const choices = [
    { id: undefined, label: t("every"), provider: undefined, unread: 0 },
    ...mailboxes.map(({ id, name, address, provider }) => ({
      id,
      label: name ? `${name}, ${address}` : address,
      provider,
      unread: mailboxCounts[id]?.inbox ?? 0,
    })),
  ]
  const selectedUnread = selected
    ? (mailboxCounts[selected.id]?.inbox ?? 0)
    : unreadTotal

  return (
    <div className="flex flex-col gap-2 px-1 group-data-[collapsible=icon]:px-0">
      <div
        role="group"
        aria-label={t("label")}
        className="flex flex-wrap items-center gap-2 group-data-[collapsible=icon]:flex-col"
      >
        {choices.map(({ id, label, provider, unread }) => {
          const isSelected = id === selected?.id
          return (
            <Tooltip key={id ?? "every"}>
              <TooltipTrigger
                render={
                  <Link
                    href={sectionRoute(section, id)}
                    aria-current={isSelected ? "true" : undefined}
                    aria-label={
                      unread > 0 ? `${label}, ${t("unread", { count: unread })}` : label
                    }
                    className={TILE_CLASS_NAME}
                    onClick={() => setOpenMobile(false)}
                  />
                }
              >
                <MailboxTile
                  provider={provider}
                  isSelected={isSelected}
                  className={cn(
                    "size-9 bg-sidebar-accent",
                    !isSelected && "hover:border-muted-foreground"
                  )}
                />
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full bg-secondary text-secondary-foreground ring-2 ring-sidebar motion-safe:animate-stamp-press"
                  >
                    <CheckIcon className="size-2.5" strokeWidth={3.5} />
                  </span>
                )}
                {unread > 0 && !isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-secondary ring-2 ring-sidebar"
                  />
                )}
              </TooltipTrigger>
              <TooltipContent
                side={isIconOnly ? "right" : "bottom"}
                hidden={isMobile}
              >
                {label}
              </TooltipContent>
            </Tooltip>
          )
        })}
        <Tooltip>
          <TooltipTrigger
            aria-label={t("connect")}
            onClick={() => {
              setOpenMobile(false)
              showSetup("connect")
            }}
            className={cn(
              TILE_CLASS_NAME,
              "size-9 items-center justify-center border border-dashed border-muted-foreground/50 text-muted-foreground transition-colors hover:border-sidebar-foreground hover:text-sidebar-foreground"
            )}
          >
            <PlusIcon aria-hidden="true" className="size-4" />
          </TooltipTrigger>
          <TooltipContent
            side={isIconOnly ? "right" : "bottom"}
            hidden={isMobile}
          >
            {t("connect")}
          </TooltipContent>
        </Tooltip>
      </div>
      <p
        key={selected?.id ?? "every"}
        aria-live="polite"
        className="flex min-w-0 items-baseline gap-2 group-data-[collapsible=icon]:hidden motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
      >
        <span className="app-item min-w-0 truncate">
          {selected ? selected.name || selected.address : t("every")}
        </span>
        {selectedUnread > 0 && (
          <span className="app-meta ml-auto shrink-0 pr-1 text-muted-foreground">
            {t("unread", { count: selectedUnread })}
          </span>
        )}
      </p>
    </div>
  )
}
