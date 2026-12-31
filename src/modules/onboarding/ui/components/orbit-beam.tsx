import { cn } from "@/lib/utils"
import {
  FALLING_LETTERS_DELAYS_MS,
  NODE_SIZE,
  ORBIT_RADIUS,
  PLANET_RADIUS,
} from "@/modules/onboarding/constants/provider-orbit"

type OrbitBeamProps = {
  isLocked: boolean
}

const BEAM_TOP = ORBIT_RADIUS - NODE_SIZE * 0.62

const BEAM_LENGTH = BEAM_TOP - PLANET_RADIUS

export function OrbitBeam({ isLocked }: OrbitBeamProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute transition-opacity duration-500",
        isLocked ? "opacity-100 delay-700" : "opacity-0"
      )}
      style={{ top: `calc(${-BEAM_TOP} * var(--unit))` }}
    >
      <span
        className="absolute w-0.5 -translate-x-1/2 bg-secondary"
        style={{ height: `calc(${BEAM_LENGTH} * var(--unit))` }}
      />
      {isLocked &&
        FALLING_LETTERS_DELAYS_MS.map((delay) => (
          <svg
            key={delay}
            viewBox="0 0 24 16"
            className="absolute w-5 -translate-x-1/2 opacity-0 motion-safe:animate-letter-fall sm:w-6"
            style={
              {
                animationDelay: `${1300 + delay}ms`,
                "--fall": `calc(${BEAM_LENGTH + 26} * var(--unit))`,
              } as React.CSSProperties
            }
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="14"
              rx="2"
              className="fill-background stroke-secondary"
              strokeWidth="1.5"
            />
            <path
              d="M2 3L12 9L22 3"
              className="fill-none stroke-secondary"
              strokeWidth="1.5"
            />
          </svg>
        ))}
    </div>
  )
}
