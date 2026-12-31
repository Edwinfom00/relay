import {
  LOGO_MARK_PATH,
  LOGO_WORDMARK_PATH,
} from "@/components/shared/logo-paths"
import { cn } from "@/lib/utils"

export type MascotMood =
  | "idle"
  | "watching"
  | "hiding"
  | "peeking"
  | "worried"
  | "sending"

type EnvelopeMascotProps = {
  mood: MascotMood
  gaze?: number
  className?: string
}

const EYE_CENTERS = [46, 74]

const LETTER_CENTER = 60

const FINGER_TIPS = [
  { offset: -7, y: 21 },
  { offset: 0, y: 18 },
  { offset: 7, y: 21 },
]

const HAND_HIDDEN = "translate-y-[30px] scale-50"

const HAND_COVERING = "translate-y-0 scale-100"

const HAND_LOWERED = "translate-y-[17px] scale-100"

const HAND_POSITIONS: Partial<Record<MascotMood, readonly string[]>> = {
  hiding: [HAND_COVERING, HAND_COVERING],
  peeking: [HAND_COVERING, HAND_LOWERED],
}

const LETTER_POSITIONS: Record<MascotMood, string> = {
  idle: "translate-y-0",
  watching: "translate-y-0",
  worried: "translate-y-[8px]",
  peeking: "translate-y-0",
  hiding: "translate-y-0",
  sending: "translate-y-[34px]",
}

const BODY_MOTIONS: Partial<Record<MascotMood, string>> = {
  worried: "motion-safe:animate-mascot-shake",
  sending: "motion-safe:animate-mascot-send",
}

const WATCHING_EYE_DROP = 3

const SMILE_PATH = "M54 40Q60 45 66 40"

const FROWN_PATH = "M54 43Q60 38 66 43"

const EMBLEM_TRANSFORM = "translate(31.5 80) scale(0.6)"

const FLAP_PATH = "M10 38H110L63 79Q60 82 57 79Z"

type MascotHandProps = {
  center: number
  position: string
}

function MascotHand({ center, position }: MascotHandProps) {
  const outward = Math.sign(center - LETTER_CENTER)

  return (
    <g
      className={cn(
        "transition-[translate,scale] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none",
        position
      )}
      style={{ transformOrigin: `${center}px 66px` }}
    >
      <path
        d={`M${center} 32L${center + outward * 9} 66`}
        className="stroke-mascot"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <circle cx={center} cy="30" r="10.5" className="fill-mascot" />
      {FINGER_TIPS.map(({ offset, y }) => (
        <circle
          key={offset}
          cx={center + offset}
          cy={y}
          r="4.6"
          className="fill-mascot"
        />
      ))}
      <circle
        cx={center - outward * 11}
        cy="31"
        r="4"
        className="fill-mascot"
      />
    </g>
  )
}

export function EnvelopeMascot({
  mood,
  gaze = 0,
  className,
}: EnvelopeMascotProps) {
  const isSealed = mood === "sending"
  const eyeDrop = mood === "watching" ? WATCHING_EYE_DROP : 0

  return (
    <svg
      viewBox="8 -6 104 110"
      aria-hidden="true"
      data-mood={mood}
      className={cn("h-24 w-auto shrink-0 overflow-visible", className)}
    >
      <g className={BODY_MOTIONS[mood]}>
        <path
          d={FLAP_PATH}
          className={cn(
            "origin-[60px_38px] fill-mascot-shade transition-[scale] duration-200 motion-reduce:transition-none",
            isSealed ? "scale-y-0" : "-scale-y-100 delay-150"
          )}
        />
        <rect
          x="8"
          y="38"
          width="104"
          height="66"
          rx="5"
          className="fill-mascot-shade"
        />
        <g
          className={cn(
            "transition-[translate] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none",
            LETTER_POSITIONS[mood],
            !isSealed && "delay-100"
          )}
        >
          <rect
            x="22"
            y="10"
            width="76"
            height="58"
            rx="3"
            strokeWidth="2.5"
            className="fill-mascot-paper stroke-mascot-ink"
          />
          <g className="origin-[60px_28px] motion-safe:animate-mascot-blink">
            {EYE_CENTERS.map((center) => (
              <circle
                key={center}
                cx={center}
                cy="28"
                r="5"
                className="fill-mascot-ink transition-transform duration-150 motion-reduce:transition-none"
                style={{ transform: `translate(${gaze}px, ${eyeDrop}px)` }}
              />
            ))}
          </g>
          <path
            d={mood === "worried" ? FROWN_PATH : SMILE_PATH}
            className="fill-none stroke-mascot-ink"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
        {EYE_CENTERS.map((center, index) => (
          <MascotHand
            key={center}
            center={center}
            position={HAND_POSITIONS[mood]?.[index] ?? HAND_HIDDEN}
          />
        ))}
        <path
          d="M8 40Q8 37 11 39L57 68Q60 70 63 68L109 39Q112 37 112 40V99A5 5 0 0 1 107 104H13A5 5 0 0 1 8 99Z"
          className="fill-mascot"
        />
        <g transform={EMBLEM_TRANSFORM} className="fill-white">
          <path d={LOGO_MARK_PATH} />
          <path d={LOGO_WORDMARK_PATH} />
        </g>
        <path
          d={FLAP_PATH}
          className={cn(
            "origin-[60px_38px] fill-mascot-shade transition-[scale] duration-200 motion-reduce:transition-none",
            isSealed ? "scale-y-100 delay-200" : "scale-y-0"
          )}
        />
        <g
          className={cn(
            "origin-[60px_56px] transition-[scale] duration-200 motion-reduce:transition-none",
            isSealed ? "scale-100 delay-350" : "scale-0"
          )}
        >
          <circle cx="60" cy="56" r="10" className="fill-mascot-paper" />
          <path
            d="M60 50.5A3.2 3.2 0 0 1 61.6 56.4L62.6 61H57.4L58.4 56.4A3.2 3.2 0 0 1 60 50.5Z"
            className="fill-mascot-ink"
          />
        </g>
      </g>
    </svg>
  )
}
