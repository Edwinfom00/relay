import type { PostmarkDate } from "@/modules/inbox/@types"

type DatePostmarkProps = {
  date: PostmarkDate
}

const WAVES = [-15, -5, 5, 15]

const TEXT_CLASS_NAME = "fill-secondary font-medium dark:fill-foreground"

export function DatePostmark({ date }: DatePostmarkProps) {
  return (
    <svg
      viewBox="-104 -40 144 80"
      aria-hidden="true"
      className="h-20 w-36 shrink-0 -rotate-6 overflow-visible motion-safe:animate-postmark-stamp @max-lg:hidden"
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
        <circle r="31" strokeWidth="1" />
      </g>
      <g textAnchor="middle" dominantBaseline="central">
        <text y="-17" className={`${TEXT_CLASS_NAME} text-[9px] uppercase`}>
          {date.month}
        </text>
        <text
          y="1"
          className={`${TEXT_CLASS_NAME} text-[22px] tracking-tight tabular-nums`}
        >
          {date.day}
        </text>
        <text y="18" className={`${TEXT_CLASS_NAME} text-[9px] tabular-nums`}>
          {date.year}
        </text>
      </g>
    </svg>
  )
}
