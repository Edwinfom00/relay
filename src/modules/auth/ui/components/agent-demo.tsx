"use client"

import { PauseIcon, PlayIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { SHOWCASE_SOURCES } from "@/modules/auth/constants/showcase"
import { useAgentRun } from "@/modules/auth/hooks/use-agent-run"
import { AgentConsole } from "@/modules/auth/ui/components/agent-console"
import { ShowcaseSortingLine } from "@/modules/auth/ui/components/showcase-sorting-line"

export function AgentDemo() {
  const t = useTranslations("auth.showcase")
  const { phase, runCount, isPaused, isStill, togglePaused } = useAgentRun()
  const { id: provider } = SHOWCASE_SOURCES[runCount % SHOWCASE_SOURCES.length]

  return (
    <>
      <ShowcaseSortingLine runCount={runCount} phase={phase} />
      <div className="relative px-10 xl:px-14">
        <AgentConsole provider={provider} phase={phase} />
        {!isStill && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={isPaused ? t("play") : t("pause")}
            className="absolute right-2 bottom-0 rounded-md text-white hover:bg-white/15 hover:text-white xl:right-5"
            onClick={togglePaused}
          >
            {isPaused ? <PlayIcon /> : <PauseIcon />}
          </Button>
        )}
      </div>
    </>
  )
}
