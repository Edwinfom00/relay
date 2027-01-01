import { InboxIcon } from "lucide-react"
import {
  MailProviderIcon,
  type MailProvider,
} from "@/components/shared/mail-provider-icon"
import { cn } from "@/lib/utils"

type MailboxTileProps = {
  provider?: MailProvider
  isSelected?: boolean
  className?: string
}

export function MailboxTile({
  provider,
  isSelected = false,
  className,
}: MailboxTileProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted/60 text-foreground transition-[border-color,box-shadow] duration-200 [&>svg]:size-1/2",
        isSelected && "border-secondary ring-1 ring-secondary",
        className
      )}
    >
      {provider ? <MailProviderIcon provider={provider} /> : <InboxIcon />}
    </span>
  )
}
