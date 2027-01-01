"use client"

import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Separator } from "@/components/ui/separator"
import { PanelButton } from "./panel-button"

type PanelNavigationProps = {
  onClose: () => void
  onPrevious?: () => void
  onNext?: () => void
}

export function PanelNavigation({
  onClose,
  onPrevious,
  onNext,
}: PanelNavigationProps) {
  const t = useTranslations("inbox.reading")

  return (
    <>
      <PanelButton label={t("close")} shortcut="Esc" onClick={onClose}>
        <XIcon />
      </PanelButton>
      <Separator orientation="vertical" className="mx-1.5 my-auto h-4!" />
      <PanelButton
        label={t("previous")}
        shortcut="K"
        disabled={!onPrevious}
        onClick={onPrevious}
      >
        <ChevronLeftIcon />
      </PanelButton>
      <PanelButton
        label={t("next")}
        shortcut="J"
        disabled={!onNext}
        onClick={onNext}
      >
        <ChevronRightIcon />
      </PanelButton>
    </>
  )
}
