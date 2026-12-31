import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { cn } from "@/lib/utils"
import type { RECENT_ROWS } from "@/modules/onboarding/constants/mail-drawer"
import { DrawerLetter } from "@/modules/onboarding/ui/components/drawer-letter"

type DrawerRowsProps = {
  rows: typeof RECENT_ROWS
  provider: MailProvider
  isSunk?: boolean
  isRiffling: boolean
  className: string
}

export function DrawerRows({
  rows,
  provider,
  isSunk,
  isRiffling,
  className,
}: DrawerRowsProps) {
  return (
    <div className={cn("relative h-full min-w-0", className)}>
      {rows.map((row) => (
        <div
          key={row.key}
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 flex",
            row.key === "back" ? "left-[8%]" : "left-0"
          )}
        >
          {row.letters.map(({ key, ...letter }) => (
            <DrawerLetter
              {...letter}
              key={key}
              position={key}
              provider={provider}
              isSunk={isSunk}
              isRiffling={isRiffling}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
