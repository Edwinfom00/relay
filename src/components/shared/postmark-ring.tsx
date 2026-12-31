import { useId } from "react"
import { cn } from "@/lib/utils"

type PostmarkRingProps = {
  text: string
  isJammed: boolean
  children: React.ReactNode
}

const TEXT_RADIUS = 83

const TEXT_CIRCUMFERENCE = 2 * Math.PI * TEXT_RADIUS

const TEXT_END_GAP = 14

const TEXT_PATH = `M0 ${-TEXT_RADIUS}A${TEXT_RADIUS} ${TEXT_RADIUS} 0 1 1 -0.01 ${-TEXT_RADIUS}`

export function PostmarkRing({ text, isJammed, children }: PostmarkRingProps) {
  const pathId = useId()

  return (
    <div className="relative aspect-square h-full motion-safe:animate-postmark-stamp">
      <svg
        viewBox="-100 -100 200 200"
        aria-hidden="true"
        className="size-full overflow-visible"
      >
        <circle r="98" className="fill-none stroke-secondary" strokeWidth="2.5" />
        <circle r="73" className="fill-none stroke-secondary" strokeWidth="1.5" />
        <g
          className={cn(
            isJammed
              ? "motion-safe:animate-postmark-jam"
              : "motion-safe:animate-postmark-turn"
          )}
        >
          <path id={pathId} d={TEXT_PATH} className="fill-none" />
          <text
            dominantBaseline="central"
            className="fill-secondary text-[13px] font-medium dark:fill-foreground"
          >
            <textPath
              href={`#${pathId}`}
              textLength={TEXT_CIRCUMFERENCE - TEXT_END_GAP}
              lengthAdjust="spacing"
            >
              {text}
            </textPath>
          </text>
        </g>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  )
}
