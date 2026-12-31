import { useId } from "react"

type PostmarkProps = {
  label: string
  className?: string
}

const WAVE_OFFSETS = [38, 52, 66, 80]

export function Postmark({ label, className }: PostmarkProps) {
  const arcId = useId()

  return (
    <svg viewBox="0 0 240 120" className={className}>
      <g
        className="fill-none stroke-foreground"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        {WAVE_OFFSETS.map((y) => (
          <path
            key={y}
            d={`M116 ${y}Q131 ${y - 9} 146 ${y}T176 ${y}T206 ${y}T236 ${y}`}
          />
        ))}
        <circle cx="60" cy="60" r="55" />
        <circle cx="60" cy="60" r="33" />
      </g>
      <path id={arcId} d="M20 60A40 40 0 1 1 20 60.1" className="fill-none" />
      <text className="fill-foreground text-[12px] font-semibold tracking-[0.08em] uppercase">
        <textPath href={`#${arcId}`} startOffset="25%" textAnchor="middle">
          {label}
        </textPath>
      </text>
      <path
        d="M45 61L56 72L77 49"
        className="fill-none stroke-foreground"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
