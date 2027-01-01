import { clockOf } from "@/lib/local-moment"
import { cn } from "@/lib/utils"

type ClockPostmarkProps = {
  localTime: string
  className?: string
}

const WAVES = [-15, -5, 5, 15]

const MARK_ANGLES = Array.from({ length: 12 }, (_, hour) => hour * 30)

const DEGREES_PER_HOUR = 30

const DEGREES_PER_MINUTE = 6

const MINUTES_PER_HOUR = 60

const DAWN_HOUR = 6

const DUSK_HOUR = 18

const HAND_CLASS_NAME =
  "transition-[rotate] duration-700 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none"

export function ClockPostmark({ localTime, className }: ClockPostmarkProps) {
  const [hour, minute] = clockOf(localTime).split(":").map(Number)
  const isNight = hour < DAWN_HOUR || hour >= DUSK_HOUR

  return (
    <svg
      viewBox="-104 -40 144 80"
      aria-hidden="true"
      className={cn(
        "h-16 w-29 shrink-0 -rotate-6 overflow-visible motion-safe:animate-postmark-stamp",
        className
      )}
    >
      <g className="fill-none stroke-secondary" strokeWidth="1.5">
        {WAVES.map((y) => (
          <path
            key={y}
            d={`M-102 ${y}q8 -6 16 0t16 0t16 0t16 0`}
            strokeLinecap="round"
          />
        ))}
        <circle r="36" strokeWidth="2" />
        <circle
          r="31"
          strokeWidth="1"
          className={cn(
            "transition-[fill] duration-500",
            isNight ? "fill-secondary" : "fill-transparent"
          )}
        />
      </g>
      <g
        className={cn(
          "transition-[stroke] duration-500",
          isNight
            ? "stroke-secondary-foreground"
            : "stroke-secondary dark:stroke-foreground"
        )}
        strokeLinecap="round"
      >
        {MARK_ANGLES.map((angle) => (
          <line
            key={angle}
            y1="-27"
            y2={angle % 90 === 0 ? "-22" : "-25"}
            strokeWidth="1.5"
            transform={`rotate(${angle})`}
          />
        ))}
        <g
          className={HAND_CLASS_NAME}
          style={{
            rotate: `${((hour % 12) + minute / MINUTES_PER_HOUR) * DEGREES_PER_HOUR}deg`,
          }}
        >
          <line y1="3" y2="-13" strokeWidth="3" />
        </g>
        <g
          className={HAND_CLASS_NAME}
          style={{ rotate: `${minute * DEGREES_PER_MINUTE}deg` }}
        >
          <line y1="4" y2="-20" strokeWidth="2" />
        </g>
      </g>
    </svg>
  )
}
