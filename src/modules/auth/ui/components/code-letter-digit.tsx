import { cn } from "@/lib/utils"
import { CODE_LETTER_SLOT } from "@/modules/auth/constants/scenes"

type CodeLetterDigitProps = {
  x: number
  digit?: string
  isNext: boolean
}

export function CodeLetterDigit({ x, digit, isNext }: CodeLetterDigitProps) {
  const { y, size } = CODE_LETTER_SLOT
  const center = { x: x + size / 2, y: y + size / 2 }

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={size}
        height={size}
        rx="6"
        strokeWidth="2.5"
        className={cn(
          "fill-white transition-colors duration-200 motion-reduce:transition-none",
          isNext ? "stroke-mascot" : "stroke-mascot-ink/15"
        )}
      />
      <g
        className={cn(
          "transition-[scale] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
          digit ? "scale-100" : "scale-0"
        )}
        style={{ transformOrigin: `${center.x}px ${center.y}px` }}
      >
        <rect
          x={x - 1}
          y={y - 1}
          width={size + 2}
          height={size + 2}
          rx="7"
          className="fill-mascot"
        />
        <text
          x={center.x}
          y={center.y + 1}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-white text-[34px] font-semibold tabular-nums"
        >
          {digit}
        </text>
      </g>
    </g>
  )
}
