"use client"

import { useTranslations } from "next-intl"
import { LOGO_MARK_PATH } from "@/components/shared/logo-paths"
import { MailProviderIcon } from "@/components/shared/mail-provider-icon"
import type { AgentPhase } from "@/modules/auth/@types"
import {
  SHOWCASE_BAND_WIDTH,
  SHOWCASE_LABEL_HEIGHT,
  SHOWCASE_MARK_CENTER,
  SHOWCASE_MARK_TRANSFORM,
  SHOWCASE_SOURCES,
  SHOWCASE_STEM,
  SHOWCASE_VIEW_BOX,
} from "@/modules/auth/constants/showcase"
import { ShowcaseLetter } from "@/modules/auth/ui/components/showcase-letter"

type ShowcaseSortingLineProps = {
  runCount: number
  phase: AgentPhase
}

const SOURCE_ICON_SIZE = 20

const WORKING_PHASES: AgentPhase[] = ["read", "find", "write"]

function completedRuns(runCount: number, sourceIndex: number) {
  const sourceCount = SHOWCASE_SOURCES.length
  return Math.floor((runCount + sourceCount - 1 - sourceIndex) / sourceCount)
}

export function ShowcaseSortingLine({
  runCount,
  phase,
}: ShowcaseSortingLineProps) {
  const t = useTranslations()
  const activeIndex = runCount % SHOWCASE_SOURCES.length

  return (
    <svg
      viewBox={SHOWCASE_VIEW_BOX}
      aria-hidden="true"
      className="h-auto min-h-0 w-full overflow-visible motion-safe:animate-line-reveal"
    >
      {WORKING_PHASES.includes(phase) && (
        <circle
          cx={SHOWCASE_MARK_CENTER.x}
          cy={SHOWCASE_MARK_CENTER.y}
          r={SHOWCASE_MARK_CENTER.radius}
          className="origin-[390px_280px] fill-none stroke-white motion-safe:animate-agent-pulse"
          strokeWidth="3"
        />
      )}
      <g className="fill-none stroke-background" strokeWidth={SHOWCASE_BAND_WIDTH}>
        {SHOWCASE_SOURCES.map(({ id, band }) => (
          <path key={id} d={band} />
        ))}
      </g>
      <g className="fill-background">
        <path d={LOGO_MARK_PATH} transform={SHOWCASE_MARK_TRANSFORM} />
        <rect {...SHOWCASE_STEM} />
      </g>
      {SHOWCASE_SOURCES.map(({ id, route, agentDistance }, index) => (
        <ShowcaseLetter
          key={`${id}-${completedRuns(runCount, index)}`}
          provider={id}
          label={t(`auth.showcase.labels.${id}`)}
          route={route}
          agentDistance={agentDistance}
          phase={index === activeIndex ? phase : "queue"}
        />
      ))}
      {SHOWCASE_SOURCES.map(({ id, y }) => (
        <g key={id}>
          <rect
            x="-400"
            y={y - SHOWCASE_LABEL_HEIGHT / 2}
            width="525"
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
            {t(`common.mailProviders.${id}`)}
          </text>
        </g>
      ))}
    </svg>
  )
}
