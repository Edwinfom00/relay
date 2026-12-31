import { useTranslations } from "next-intl"
import { LOGO_MARK_PATH } from "@/components/shared/logo-paths"
import { MailProviderIcon } from "@/components/shared/mail-provider-icon"
import {
  SHOWCASE_BAND_WIDTH,
  SHOWCASE_LABEL_HEIGHT,
  SHOWCASE_LETTERS,
  SHOWCASE_LOOP_SECONDS,
  SHOWCASE_MARK_TRANSFORM,
  SHOWCASE_SOURCES,
  SHOWCASE_STEM,
  SHOWCASE_VIEW_BOX,
} from "@/modules/auth/constants/showcase"
import { ShowcaseLetter } from "@/modules/auth/ui/components/showcase-letter"

const SOURCE_ICON_SIZE = 20

const LETTER_INTERVAL_SECONDS = SHOWCASE_LOOP_SECONDS / SHOWCASE_LETTERS.length

export function ShowcaseSortingLine() {
  const t = useTranslations("auth.showcase")

  return (
    <svg
      viewBox={SHOWCASE_VIEW_BOX}
      aria-hidden="true"
      className="h-auto w-full motion-safe:animate-line-reveal"
    >
      <g className="fill-none stroke-background" strokeWidth={SHOWCASE_BAND_WIDTH}>
        {SHOWCASE_SOURCES.map(({ id, band }) => (
          <path key={id} d={band} />
        ))}
      </g>
      <g className="fill-background">
        <path d={LOGO_MARK_PATH} transform={SHOWCASE_MARK_TRANSFORM} />
        <rect {...SHOWCASE_STEM} />
      </g>
      {SHOWCASE_LETTERS.map(({ label, sourceIndex, restDistance }, index) => (
        <ShowcaseLetter
          key={label}
          label={t(`labels.${label}`)}
          route={SHOWCASE_SOURCES[sourceIndex].route}
          envelopeClassName={SHOWCASE_SOURCES[sourceIndex].envelopeClassName}
          restDistance={restDistance}
          delaySeconds={index * LETTER_INTERVAL_SECONDS}
        />
      ))}
      {SHOWCASE_SOURCES.map(({ id, y }) => (
        <g key={id}>
          <rect
            x="-20"
            y={y - SHOWCASE_LABEL_HEIGHT / 2}
            width="145"
            height={SHOWCASE_LABEL_HEIGHT}
            className="fill-background"
          />
          <MailProviderIcon
            provider={id}
            x="22"
            y={y - SOURCE_ICON_SIZE / 2}
            width={SOURCE_ICON_SIZE}
            height={SOURCE_ICON_SIZE}
          />
          <text
            x="52"
            y={y}
            dominantBaseline="central"
            className="fill-foreground text-[17px] font-medium tracking-tight"
          >
            {t(`sources.${id}`)}
          </text>
        </g>
      ))}
    </svg>
  )
}
