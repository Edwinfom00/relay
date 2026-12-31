import { CheckIcon, MousePointer2Icon } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  type MailProvider,
  MailProviderIcon,
} from "@/components/shared/mail-provider-icon"
import { cn } from "@/lib/utils"
import type { AgentPhase } from "@/modules/auth/@types"
import { AGENT_STEPS } from "@/modules/auth/constants/agent-run"
import { hasReachedPhase } from "@/modules/auth/hooks/use-agent-run"
import { AgentStepRow } from "@/modules/auth/ui/components/agent-step-row"

type AgentConsoleProps = {
  provider: MailProvider
  phase: AgentPhase
}

function statusForPhase(phase: AgentPhase) {
  if (hasReachedPhase(phase, "approved")) return "approved"
  if (phase === "ask") return "ask"
  return hasReachedPhase(phase, "read") ? "working" : "waiting"
}

export function AgentConsole({ provider, phase }: AgentConsoleProps) {
  const t = useTranslations("auth.showcase")
  const isApproved = hasReachedPhase(phase, "approved")
  const canApprove = hasReachedPhase(phase, "ask")

  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3.5 rounded-md bg-background p-4 text-foreground"
    >
      <div
        key={provider}
        className="flex items-center gap-2.5 border-b pb-3 text-sm motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-left-3"
      >
        <MailProviderIcon provider={provider} className="size-4 shrink-0" />
        <span className="shrink-0 font-medium">
          {t(`runs.${provider}.sender`)}
        </span>
        <span className="truncate text-muted-foreground">
          {t(`runs.${provider}.subject`)}
        </span>
      </div>
      <ul className="flex flex-col gap-3">
        {AGENT_STEPS.map((step) => (
          <AgentStepRow
            key={step}
            step={step}
            provider={provider}
            phase={phase}
          />
        ))}
      </ul>
      <div className="flex h-8 items-center justify-between gap-3 text-sm">
        <span className="font-medium">{t(`status.${statusForPhase(phase)}`)}</span>
        <span
          className={cn(
            "relative flex h-8 items-center gap-1.5 rounded-md px-3 font-medium transition-[background-color,color,opacity,scale] duration-300",
            canApprove ? "opacity-100" : "opacity-0",
            isApproved
              ? "bg-muted text-foreground"
              : "bg-secondary text-white",
            phase === "approved" && "motion-safe:scale-96"
          )}
        >
          {isApproved && <CheckIcon className="size-4 text-secondary" />}
          {t(`runs.${provider}.action`)}
          <MousePointer2Icon
            className={cn(
              "absolute top-5 left-[92%] size-5 fill-foreground stroke-background transition-[translate,opacity] duration-1000 ease-out motion-reduce:hidden",
              canApprove && phase !== "depart"
                ? "translate-0 opacity-100"
                : "translate-x-10 translate-y-10 opacity-0"
            )}
          />
        </span>
      </div>
    </div>
  )
}
