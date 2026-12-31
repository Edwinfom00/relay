import { cn } from "@/lib/utils"

type ReplyStripProps = {
  className?: string
  children: React.ReactNode
}

export function ReplyStrip({ className, children }: ReplyStripProps) {
  return (
    <div
      className={cn(
        "shrink-0 border-t px-4 py-2.5 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in",
        className
      )}
    >
      {children}
    </div>
  )
}
