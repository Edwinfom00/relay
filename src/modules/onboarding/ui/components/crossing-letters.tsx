import { CROSSING_LETTERS_DELAYS_MS } from "@/modules/onboarding/constants/access-coupling"

const FIRST_CROSSING_MS = 1700

export function CrossingLetters() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-16 max-sm:hidden"
    >
      {CROSSING_LETTERS_DELAYS_MS.map((delay) => (
        <svg
          key={delay}
          viewBox="0 0 24 16"
          className="absolute left-1/2 w-9 -translate-1/2 opacity-0 motion-safe:animate-letter-cross"
          style={{ animationDelay: `${FIRST_CROSSING_MS + delay}ms` }}
        >
          <rect
            x="1"
            y="1"
            width="22"
            height="14"
            rx="2"
            className="fill-white stroke-secondary"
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
