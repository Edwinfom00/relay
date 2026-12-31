"use client"

import { useTranslations } from "next-intl"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { cn } from "@/lib/utils"
import {
  DEGREES_PER_SLOT,
  ORBIT_CENTER_Y,
  ORBIT_HEIGHT,
  ORBIT_RADIUS,
  SEARCH_SPIN_MS,
  TICK_COUNT,
  TICK_RING_RADIUS,
  WHEEL_SLOTS,
} from "@/modules/onboarding/constants/provider-orbit"
import {
  providerAtSlot,
  useProviderWheel,
} from "@/modules/onboarding/hooks/use-provider-wheel"
import { OrbitBeam } from "@/modules/onboarding/ui/components/orbit-beam"
import { OrbitRing } from "@/modules/onboarding/ui/components/orbit-ring"
import { OrbitSatellites } from "@/modules/onboarding/ui/components/orbit-satellites"
import { ProviderNode } from "@/modules/onboarding/ui/components/provider-node"
import { ProviderPlanet } from "@/modules/onboarding/ui/components/provider-planet"

type ProviderOrbitProps = {
  selected: MailProvider | null
  isSearching: boolean
  disabled: boolean
  onSelect: (provider: MailProvider) => void
}

const TICK_GAP = (2 * Math.PI * TICK_RING_RADIUS) / TICK_COUNT

const SLOTS = Array.from({ length: WHEEL_SLOTS }, (_, slot) => slot)

function wheelMotion(
  isDragging: boolean,
  isSpinning: boolean
): React.CSSProperties | undefined {
  if (isDragging) return undefined
  return isSpinning
    ? {
        transitionProperty: "rotate",
        transitionDuration: `${SEARCH_SPIN_MS}ms`,
        transitionTimingFunction: "linear",
      }
    : {
        transitionProperty: "rotate",
        transitionDuration: "1500ms",
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
      }
}

function slotDistance(slot: number, position: number) {
  const distance = slot - position
  return distance - Math.round(distance / WHEEL_SLOTS) * WHEEL_SLOTS
}

export function ProviderOrbit({
  selected,
  isSearching,
  disabled,
  onSelect,
}: ProviderOrbitProps) {
  const t = useTranslations("onboarding.provider")
  const providerName = useTranslations("common.mailProviders")
  const wheel = useProviderWheel({ selected, isSearching, disabled, onSelect })
  const { position, isDragging, isSpinning, shownProvider } = wheel
  const wheelAngle = -position * DEGREES_PER_SLOT
  const motion = wheelMotion(isDragging, isSpinning)

  return (
    <div
      role="group"
      aria-label={t("choicesLabel")}
      className={cn(
        "relative h-(--orbit-height) shrink-0 touch-pan-y overflow-hidden select-none [--orbit-height:clamp(15rem,40svh,21rem)] sm:[--orbit-height:clamp(17rem,50svh,42rem)]",
        isDragging ? "cursor-grabbing" : "cursor-grab"
      )}
      style={
        {
          "--unit": `calc(var(--orbit-height) / ${ORBIT_HEIGHT})`,
        } as React.CSSProperties
      }
      {...wheel.wheelProps}
    >
      <div
        className="absolute left-1/2"
        style={{ top: `calc(${ORBIT_CENTER_Y} * var(--unit))` }}
      >
        <div className="motion-safe:animate-planet-rise">
          <OrbitRing radius={ORBIT_RADIUS} />
          <OrbitSatellites />
          <OrbitBeam isLocked={!!shownProvider && !isDragging} />
          <div
            className="absolute motion-reduce:transition-none"
            style={{ ...motion, rotate: `${wheelAngle}deg` }}
          >
            <svg
              aria-hidden="true"
              viewBox="-680 -680 1360 1360"
              className="pointer-events-none absolute max-w-none -translate-1/2"
              style={{ width: "calc(1360 * var(--unit))" }}
            >
              <circle
                r={TICK_RING_RADIUS}
                className="fill-none stroke-foreground/25"
                strokeWidth="12"
                strokeDasharray={`2 ${TICK_GAP - 2}`}
              />
            </svg>
            {SLOTS.map((slot) => {
              const provider = providerAtSlot(slot)
              const distance = slotDistance(slot, position)
              return (
                <ProviderNode
                  key={slot}
                  provider={provider}
                  slotAngle={slot * DEGREES_PER_SLOT}
                  wheelAngle={wheelAngle}
                  motion={motion}
                  isPrimary={distance > -1.5 && distance <= 2.5}
                  isSelected={
                    provider === shownProvider && Math.abs(distance) <= 0.5
                  }
                  disabled={disabled}
                  onSelect={() => onSelect(provider)}
                />
              )
            })}
          </div>
          <ProviderPlanet
            title={
              shownProvider
                ? providerName(shownProvider)
                : t(isSearching ? "planet.searching" : "planet.idle")
            }
            caption={shownProvider ? t("planet.ready") : undefined}
          />
        </div>
      </div>
    </div>
  )
}
