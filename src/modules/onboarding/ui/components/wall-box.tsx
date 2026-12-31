import { cn } from "@/lib/utils"

type WallBoxProps = {
  number: number
  column: number
  row: number
  distance: number
  isInstalled: boolean
  delayPerBoxMs: number
}

export function WallBox({
  number,
  column,
  row,
  distance,
  isInstalled,
  delayPerBoxMs,
}: WallBoxProps) {
  return (
    <div
      aria-hidden="true"
      className="relative rounded-[4px] border perspective-midrange"
      style={{ gridColumn: column, gridRow: row }}
    >
      <div
        className={cn(
          "absolute -inset-px flex origin-left flex-col justify-between rounded-[4px] bg-showcase p-3 text-white transition-[transform,opacity] ease-[cubic-bezier(0.34,1.2,0.64,1)] motion-reduce:transition-none",
          isInstalled
            ? "transform-[rotateY(0deg)] opacity-100 duration-700"
            : "transform-[rotateY(-100deg)] opacity-0 duration-300"
        )}
        style={{
          transitionDelay: `${isInstalled ? distance * delayPerBoxMs : 0}ms`,
        }}
      >
        <span className="text-xs font-medium tabular-nums">{number}</span>
        <svg viewBox="0 0 10 16" className="h-4 self-end fill-white/70">
          <circle cx="5" cy="5" r="4" />
          <path d="M5 4L8 16H2Z" />
        </svg>
      </div>
    </div>
  )
}
