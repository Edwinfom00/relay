import { RelayMark } from "@/components/shared/relay-mark"
import { cn } from "@/lib/utils"

type SyncRingProps = {
  percent: number
  isMoving: boolean
  isStopped: boolean
}

export function SyncRing({ percent, isMoving, isStopped }: SyncRingProps) {
  return (
    <span
      aria-hidden="true"
      className="relative flex size-6 shrink-0 items-center justify-center [&>svg:last-child]:size-3"
    >
      <svg
        viewBox="0 0 24 24"
        className="absolute inset-0 size-6! -rotate-90 fill-none"
        strokeWidth="2.5"
      >
        <circle cx="12" cy="12" r="10" className="stroke-border" />
        <circle
          cx="12"
          cy="12"
          r="10"
          pathLength="100"
          strokeDasharray={`${percent} 100`}
          className={cn(
            "transition-[stroke-dasharray] duration-1200 ease-out motion-reduce:transition-none",
            isStopped ? "stroke-destructive" : "stroke-secondary",
            isMoving && "motion-safe:animate-pulse"
          )}
        />
      </svg>
      <RelayMark />
    </span>
  )
}
