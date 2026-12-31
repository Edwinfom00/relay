import { COUNTER_DIGITS_MIN } from "@/lib/sorting-line"
import { cn } from "@/lib/utils"

type RollingCounterProps = {
  value: number
  highest: number
  isCompact: boolean
}

const DIGITS = Array.from({ length: 10 }, (_, digit) => digit)

export function RollingCounter({
  value,
  highest,
  isCompact,
}: RollingCounterProps) {
  const length = Math.max(COUNTER_DIGITS_MIN, String(highest).length)
  const digits = String(value).padStart(length, "0").split("").map(Number)

  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex gap-1 leading-none tabular-nums",
        isCompact
          ? "text-4xl"
          : "text-[clamp(2.25rem,min(5vw,9svh),4.75rem)]"
      )}
    >
      {digits.map((digit, index) => (
        <span
          key={length - index}
          className="relative h-[1.3em] w-[0.86em] overflow-hidden rounded-sm bg-primary-foreground text-primary"
        >
          <span
            className="flex flex-col transition-[translate] duration-1200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ translate: `0 ${digit * -10}%` }}
          >
            {DIGITS.map((candidate) => (
              <span
                key={candidate}
                className="flex h-[1.3em] shrink-0 items-center justify-center font-medium"
              >
                {candidate}
              </span>
            ))}
          </span>
          <span className="absolute inset-x-0 top-1/2 h-px bg-primary/20" />
        </span>
      ))}
    </div>
  )
}
