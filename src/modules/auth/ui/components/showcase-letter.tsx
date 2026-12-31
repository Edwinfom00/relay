import {
  SHOWCASE_LABEL_VISIBLE_FROM,
  SHOWCASE_LOOP_SECONDS,
} from "@/modules/auth/constants/showcase"

type ShowcaseLetterProps = {
  label: string
  route: string
  envelopeClassName: string
  restDistance: number
  delaySeconds: number
}

export function ShowcaseLetter({
  label,
  route,
  envelopeClassName,
  restDistance,
  delaySeconds,
}: ShowcaseLetterProps) {
  const isLabelledAtRest = restDistance >= SHOWCASE_LABEL_VISIBLE_FROM
  const timing = {
    animationDuration: `${SHOWCASE_LOOP_SECONDS}s`,
    animationDelay: `-${delaySeconds}s`,
  }

  return (
    <g
      className="motion-safe:animate-letter-travel"
      style={{
        offsetPath: `path("${route}")`,
        offsetRotate: "0deg",
        offsetDistance: `${restDistance}%`,
        ...timing,
      }}
    >
      <g
        className="motion-safe:animate-letter-grow"
        style={{ scale: isLabelledAtRest ? 1 : 0.7, ...timing }}
      >
        <rect
          x="-22"
          y="-15"
          width="44"
          height="30"
          rx="3"
          className={envelopeClassName}
        />
        <path
          d="M-19 -11L0 4L19 -11"
          className="fill-none stroke-background"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <text
        x="32"
        dominantBaseline="central"
        className="fill-foreground text-[17px] font-medium tracking-tight motion-safe:animate-letter-label"
        style={{ opacity: isLabelledAtRest ? 1 : 0, ...timing }}
      >
        {label}
      </text>
    </g>
  )
}
