import { cn } from "@/lib/utils"
import { LETTER_STEP_MS } from "@/modules/onboarding/constants/mail-drawer"

type DrawerLetterProps = {
  position: number
  tilt: number
  sinkPercent: number
  isComplete: boolean
  isSunk?: boolean
  isRiffling: boolean
}

export function DrawerLetter({
  position,
  tilt,
  sinkPercent,
  isComplete,
  isSunk = false,
  isRiffling,
}: DrawerLetterProps) {
  const delayMs = position * LETTER_STEP_MS

  return (
    <span className="group/letter pointer-events-none relative h-full min-w-0 flex-1">
      <span
        className="absolute bottom-0 left-0 w-[clamp(9.5rem,21vw,20rem)] transition-[translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{
          translate: `0 ${isSunk ? 130 : sinkPercent}%`,
          transitionDelay: `${delayMs}ms`,
        }}
      >
        <span
          className={cn(
            "block",
            isRiffling
              ? "motion-safe:animate-letter-riffle"
              : "motion-safe:animate-letter-file"
          )}
          style={{ animationDelay: `${delayMs}ms` }}
        >
          <svg
            viewBox="0 0 300 200"
            className="pointer-events-auto block w-full transition-[translate] duration-300 ease-out hover:-translate-y-5 motion-reduce:transition-none"
            style={{ rotate: `${tilt}deg` }}
          >
            <rect
              x="1.5"
              y="1.5"
              width="297"
              height="197"
              rx="8"
              strokeWidth="3"
              className={
                isComplete
                  ? "fill-secondary stroke-background"
                  : "fill-background stroke-foreground/45"
              }
            />
            <path
              d="M8 8L141 104Q150 110 159 104L292 8"
              strokeWidth="3"
              className={cn(
                "fill-none",
                isComplete ? "stroke-background" : "stroke-foreground/45"
              )}
            />
          </svg>
        </span>
      </span>
    </span>
  )
}
