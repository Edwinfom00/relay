"use client"

import { useEffect, useState } from "react"
import {
  MAIL_PROVIDERS,
  type MailProvider,
} from "@/components/shared/mail-provider-icon"
import { useMediaQuery } from "@/hooks/use-media-query"
import {
  DEGREES_PER_SLOT,
  ORBIT_CENTER_Y,
  ORBIT_HEIGHT,
  SEARCH_SPIN_MS,
  SEARCH_SPIN_SLOTS,
  WHEEL_DRAG_THRESHOLD_DEGREES,
} from "@/modules/onboarding/constants/provider-orbit"

type ProviderWheelParams = {
  selected: MailProvider | null
  isSearching: boolean
  disabled: boolean
  onSelect: (provider: MailProvider) => void
}

type WheelDrag = {
  startAngle: number
  startPosition: number
  hasMoved: boolean
}

const PROVIDER_COUNT = MAIL_PROVIDERS.length

function shortestTurn(position: number, provider: MailProvider) {
  const distance = MAIL_PROVIDERS.indexOf(provider) - position
  return distance - Math.round(distance / PROVIDER_COUNT) * PROVIDER_COUNT
}

function pointerAngle(event: React.PointerEvent<HTMLElement>) {
  const { left, top, width, height } =
    event.currentTarget.getBoundingClientRect()
  const x = event.clientX - (left + width / 2)
  const y = event.clientY - (top + height * (ORBIT_CENTER_Y / ORBIT_HEIGHT))
  return (Math.atan2(x, -y) * 180) / Math.PI
}

export function providerAtSlot(slot: number): MailProvider {
  const index =
    ((Math.round(slot) % PROVIDER_COUNT) + PROVIDER_COUNT) % PROVIDER_COUNT
  return MAIL_PROVIDERS[index]
}

export function useProviderWheel({
  selected,
  isSearching,
  disabled,
  onSelect,
}: ProviderWheelParams) {
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
  const [position, setPosition] = useState(0)
  const [settled, setSettled] = useState<MailProvider | null>(null)
  const [drag, setDrag] = useState<WheelDrag | null>(null)
  const isSpinning = isSearching && !selected && !prefersReducedMotion

  if (!drag && selected !== settled) {
    setSettled(selected)
    if (selected) {
      const extraTurn = settled ? 0 : PROVIDER_COUNT
      setPosition(position + shortestTurn(position, selected) + extraTurn)
    }
  }

  useEffect(() => {
    if (!isSpinning) return
    const spin = () => setPosition((current) => current + SEARCH_SPIN_SLOTS)
    const start = window.setTimeout(spin, 0)
    const interval = window.setInterval(spin, SEARCH_SPIN_MS)
    return () => {
      window.clearTimeout(start)
      window.clearInterval(interval)
    }
  }, [isSpinning])

  function onPointerDown(event: React.PointerEvent<HTMLElement>) {
    if (disabled || event.button !== 0) return
    setDrag({
      startAngle: pointerAngle(event),
      startPosition: position,
      hasMoved: false,
    })
  }

  function onPointerMove(event: React.PointerEvent<HTMLElement>) {
    if (!drag) return
    const turnedDegrees = pointerAngle(event) - drag.startAngle
    if (!drag.hasMoved) {
      if (Math.abs(turnedDegrees) < WHEEL_DRAG_THRESHOLD_DEGREES) return
      event.currentTarget.setPointerCapture(event.pointerId)
      setDrag({ ...drag, hasMoved: true })
    }
    setPosition(drag.startPosition - turnedDegrees / DEGREES_PER_SLOT)
  }

  function onPointerUp() {
    if (!drag) return
    setDrag(null)
    if (!drag.hasMoved) return

    const provider = providerAtSlot(position)
    setPosition(Math.round(position))
    setSettled(provider)
    onSelect(provider)
  }

  function onPointerCancel() {
    if (!drag) return
    setDrag(null)
    setPosition(drag.startPosition)
  }

  const isDragging = !!drag?.hasMoved

  return {
    position,
    isDragging,
    isSpinning,
    shownProvider: isDragging ? providerAtSlot(position) : selected,
    wheelProps: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  }
}
