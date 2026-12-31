import { CheckIcon, CircleAlertIcon, ClockIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { MailProviderIcon } from "@/components/shared/mail-provider-icon"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"
import type { MailboxCheck } from "@/modules/inbox/@types"

type SyncMailboxRowProps = {
  check: MailboxCheck
}

const STATUS_ICONS: Record<MailboxCheck["status"], React.ComponentType> = {
  queued: ClockIcon,
  checking: Spinner,
  upToDate: CheckIcon,
  postponed: ClockIcon,
  notReady: ClockIcon,
  failed: CircleAlertIcon,
  accessLost: CircleAlertIcon,
}

export function SyncMailboxRow({ check }: SyncMailboxRowProps) {
  const t = useTranslations("inbox.sync")
  const { mailbox, status, newMessages } = check
  const Icon = STATUS_ICONS[status]
  const isBroken = status === "failed" || status === "accessLost"

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <MailProviderIcon
        provider={mailbox.provider}
        className="size-5 shrink-0"
      />
      <span className="app-item min-w-0 flex-1 truncate">
        {mailbox.address}
      </span>
      <span
        className={cn(
          "app-meta flex max-w-[60%] items-center gap-1.5 text-right [&>svg]:size-4 [&>svg]:shrink-0",
          isBroken ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {newMessages > 0
          ? t("newMessages", { count: newMessages })
          : t(`status.${status}`)}
        <Icon />
      </span>
    </li>
  )
}
