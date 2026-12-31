import { CheckIcon, PenLineIcon, ScanTextIcon, SearchIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"
import type { AgentPhase, AgentStep } from "@/modules/auth/@types"
import { hasReachedPhase } from "@/modules/auth/hooks/use-agent-run"

type AgentStepRowProps = {
  step: AgentStep
  provider: MailProvider
  phase: AgentPhase
}

const STEP_ICONS = { read: ScanTextIcon, find: SearchIcon, write: PenLineIcon }

const WORD_DELAY_MS = 150

function StreamedText({ text }: { text: string }) {
  return text.split(" ").map((word, index) => (
    <span
      key={index}
      className="motion-safe:animate-in motion-safe:fill-mode-both motion-safe:fade-in"
      style={{ animationDelay: `${index * WORD_DELAY_MS}ms` }}
    >
      {word}{" "}
    </span>
  ))
}

export function AgentStepRow({ step, provider, phase }: AgentStepRowProps) {
  const t = useTranslations("auth.showcase")
  const StepIcon = STEP_ICONS[step]
  const isStarted = hasReachedPhase(phase, step)
  const isWorking = phase === step
  const isDone = isStarted && !isWorking
  const isStreaming = step === "write" && isStarted
  const result = t(`runs.${provider}.${step}`)

  return (
    <li
      className={cn(
        "grid grid-cols-[1.75rem_5rem_1fr_1rem] items-start gap-x-2 text-sm transition-opacity duration-300",
        step === "write" ? "h-10" : "h-5",
        !isStarted && "opacity-35"
      )}
    >
      <span
        className={cn(
          "-mt-0.5 flex size-6 items-center justify-center rounded-[4px] transition-colors duration-300",
          isWorking ? "bg-secondary text-white" : "bg-muted text-foreground"
        )}
      >
        <StepIcon className="size-3.5" />
      </span>
      <span className="font-medium">{t(`agents.${step}.name`)}</span>
      <span className="line-clamp-2 leading-5 text-muted-foreground">
        {isStreaming && <StreamedText text={result} />}
        {!isStreaming && isDone && result}
        {!isStreaming && isWorking && t(`agents.${step}.working`)}
      </span>
      <span className="pt-0.5">
        {isWorking && <Spinner className="text-secondary" />}
        {isDone && <CheckIcon className="size-4 text-secondary" />}
      </span>
    </li>
  )
}
