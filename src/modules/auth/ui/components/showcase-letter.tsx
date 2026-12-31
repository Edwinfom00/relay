import { EnvelopeGlyph } from "@/components/shared/envelope-glyph"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { cn } from "@/lib/utils"
import type { AgentPhase } from "@/modules/auth/@types"
import { SHOWCASE_QUEUE_DISTANCE } from "@/modules/auth/constants/showcase"

type ShowcaseLetterProps = {
  provider: MailProvider
  label: string
  route: string
  agentDistance: number
  phase: AgentPhase
}

const END_DISTANCE = 100

function distanceForPhase(phase: AgentPhase, agentDistance: number) {
  if (phase === "queue") return SHOWCASE_QUEUE_DISTANCE
  return phase === "depart" ? END_DISTANCE : agentDistance
}

export function ShowcaseLetter({
  provider,
  label,
  route,
  agentDistance,
  phase,
}: ShowcaseLetterProps) {
  const isQueued = phase === "queue"
  const isLabelled = phase === "approved" || phase === "depart"
  const isScanned = phase === "read" || phase === "find" || phase === "write"

  return (
    <g
      className={cn(
        "transition-[offset-distance,opacity] duration-1300 ease-in-out motion-safe:animate-letter-queue motion-reduce:transition-none",
        phase === "depart" && "opacity-0 [transition-delay:0s,0.9s] [transition-duration:1.3s,0.3s]"
      )}
      style={{
        offsetPath: `path("${route}")`,
        offsetRotate: "0deg",
        offsetDistance: `${distanceForPhase(phase, agentDistance)}%`,
      }}
    >
      <g
        className={cn(
          "transition-[scale] duration-1300 motion-reduce:transition-none",
          isQueued ? "scale-70" : "scale-110"
        )}
      >
        <EnvelopeGlyph provider={provider} />
        {isScanned && (
          <rect
            x="-1.5"
            y="-21"
            width="3"
            height="42"
            rx="1.5"
            className="fill-secondary motion-safe:animate-letter-scan"
          />
        )}
      </g>
      <text
        x="34"
        dominantBaseline="central"
        className={cn(
          "fill-foreground text-[17px] font-medium tracking-tight transition-opacity duration-300 motion-reduce:transition-none",
          isLabelled ? "opacity-100" : "opacity-0"
        )}
      >
        {label}
      </text>
    </g>
  )
}
