import { EnvelopeGlyph } from "@/components/shared/envelope-glyph"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import {
  SHOWCASE_LABEL_VISIBLE_FROM,
  SHOWCASE_LOOP_SECONDS,
} from "@/modules/auth/constants/showcase"

type ShowcaseLetterProps = {
  label: string
  route: string
  provider: MailProvider
  restDistance: number
  delaySeconds: number
}

export function ShowcaseLetter({
  label,
  route,
  provider,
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
        <EnvelopeGlyph provider={provider} />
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
