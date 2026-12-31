import { cn } from "@/lib/utils"

type DrawerDividerProps = {
  label: string
  isFilled?: boolean
}

export function DrawerDivider({ label, isFilled }: DrawerDividerProps) {
  return (
    <span
      className={cn(
        "relative flex h-[94%] shrink-0 justify-center rounded-t-md border-2 border-b-0 border-primary px-2 pt-2 text-sm font-medium whitespace-nowrap tabular-nums motion-safe:animate-letter-file sm:px-3",
        isFilled ? "bg-primary text-primary-foreground" : "bg-background"
      )}
    >
      {label}
    </span>
  )
}
