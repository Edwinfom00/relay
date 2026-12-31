"use client"

import { useMemo, useState } from "react"
import { Combobox } from "@base-ui/react/combobox"
import { ChevronDownIcon, SearchIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  detectTimeZone,
  formatOffset,
  listTimeZones,
  timeZoneCity,
  timeZoneOffsetHours,
} from "@/lib/time-zone"
import { TIME_ZONE_RESULT_LIMIT } from "@/modules/onboarding/constants/time-zone-dial"
import { TimeZoneOption } from "@/modules/onboarding/ui/components/time-zone-option"

type TimeZonePickerProps = {
  now: Date | null
  timeZone: string
  shownTimeZone: string
  disabled: boolean
  isInvalid: boolean
  errorId: string
  portalRef: React.RefObject<HTMLDivElement | null>
  onSelect: (timeZone: string) => void
}

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replaceAll("−", "-")
    .replace(/[_/\s]+/g, " ")
    .toLowerCase()
    .trim()
}

export function TimeZonePicker({
  now,
  timeZone,
  shownTimeZone,
  disabled,
  isInvalid,
  errorId,
  portalRef,
  onSelect,
}: TimeZonePickerProps) {
  const t = useTranslations("onboarding.profile")
  const [isOpen, setIsOpen] = useState(false)

  const { detectedTimeZone, timeZones } = useMemo(() => {
    if (!isOpen) return { detectedTimeZone: "", timeZones: [] }
    const detected = detectTimeZone()
    return {
      detectedTimeZone: detected,
      timeZones: [...new Set([detected, timeZone, ...listTimeZones()])].filter(
        Boolean
      ),
    }
  }, [isOpen, timeZone])

  const searchTextByTimeZone = useMemo(
    () =>
      new Map(
        now
          ? timeZones.map((candidate) => [
              candidate,
              normalize(
                `${candidate} ${formatOffset(timeZoneOffsetHours(candidate, now))}`
              ),
            ])
          : []
      ),
    [timeZones, now]
  )

  const city = shownTimeZone ? timeZoneCity(shownTimeZone) : t("detecting")

  return (
    <Combobox.Root
      items={timeZones}
      value={timeZone || null}
      open={isOpen}
      onOpenChange={setIsOpen}
      onValueChange={(nextTimeZone) => {
        if (nextTimeZone) onSelect(nextTimeZone)
      }}
      itemToStringLabel={timeZoneCity}
      filter={(candidate, query) =>
        searchTextByTimeZone.get(candidate)?.includes(normalize(query)) ?? false
      }
      limit={TIME_ZONE_RESULT_LIMIT}
      autoHighlight
      disabled={disabled || !now}
    >
      <Combobox.Trigger
        aria-label={t("timeZoneLabel", { city })}
        aria-invalid={isInvalid}
        aria-describedby={errorId}
        className="group/city relative flex min-w-0 items-baseline gap-[0.12em] rounded-sm text-secondary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:opacity-60 dark:text-foreground"
      >
        <span
          key={city}
          className="min-w-0 truncate pb-[0.12em] motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
        >
          {city}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className="size-[0.5em] shrink-0 transition-transform duration-300 group-data-popup-open/city:rotate-180 motion-reduce:transition-none"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-[calc(0.12em-2px)] h-0.5 rounded-full bg-secondary"
        />
      </Combobox.Trigger>
      <Combobox.Portal container={portalRef}>
        <Combobox.Positioner
          side="bottom"
          sideOffset={12}
          collisionPadding={16}
          className="isolate z-50"
        >
          <Combobox.Popup className="flex max-h-[min(26rem,var(--available-height))] w-[min(24rem,var(--available-width))] origin-(--transform-origin) flex-col overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-xl transition-[scale,opacity,translate] duration-200 ease-out outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:-translate-y-2 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
            <div className="flex items-center gap-3 border-b px-4">
              <SearchIcon
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
              <Combobox.Input
                aria-label={t("searchLabel")}
                placeholder={t("searchPlaceholder")}
                className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              />
            </div>
            <Combobox.Empty className="px-4 py-6 text-center text-sm text-muted-foreground empty:hidden">
              {t("noResults")}
            </Combobox.Empty>
            <Combobox.List className="min-h-0 flex-1 scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0">
              {(candidate: string) =>
                now && (
                  <TimeZoneOption
                    key={candidate}
                    timeZone={candidate}
                    now={now}
                    isDetected={candidate === detectedTimeZone}
                  />
                )
              }
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
