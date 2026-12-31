"use client"

import { useMemo, useState } from "react"
import {
  shortestTurn,
  timeZoneOffsetHours,
  wrapHours,
} from "@/lib/time-zone"
import type { DialCity } from "@/modules/onboarding/@types"
import {
  DEGREES_PER_HOUR,
  DIAL_DRAG_THRESHOLD_DEGREES,
  DIAL_TIME_ZONES,
} from "@/modules/onboarding/constants/time-zone-dial"

type TimeZoneDialParams = {
  now: Date | null
  timeZone: string
  onSelect: (timeZone: string) => void
}

type DialDrag = {
  startAngle: number
  startPosition: number
  hasMoved: boolean
}

function listDialCities(timeZone: string, now: Date | null): DialCity[] {
  if (!now) return []

  const cityBySlot = new Map<number, DialCity>()
  for (const candidate of [timeZone, ...DIAL_TIME_ZONES]) {
    if (!candidate) continue
    const offsetHours = timeZoneOffsetHours(candidate, now)
    const slot = wrapHours(offsetHours)
    if (cityBySlot.has(slot)) continue
    cityBySlot.set(slot, { timeZone: candidate, offsetHours })
  }
  return [...cityBySlot.values()]
}

function nearestCity(cities: DialCity[], position: number) {
  return cities.reduce((nearest, city) =>
    Math.abs(shortestTurn(position, city.offsetHours)) <
    Math.abs(shortestTurn(position, nearest.offsetHours))
      ? city
      : nearest
  )
}

function pointerAngle(event: React.PointerEvent<SVGSVGElement>) {
  const matrix = event.currentTarget.getScreenCTM()
  if (!matrix) return 0
  const x = event.clientX - matrix.e
  const y = event.clientY - matrix.f
  return (Math.atan2(x, -y) * 180) / Math.PI
}

export function useTimeZoneDial({
  now,
  timeZone,
  onSelect,
}: TimeZoneDialParams) {
  const [position, setPosition] = useState(0)
  const [settledTimeZone, setSettledTimeZone] = useState("")
  const [drag, setDrag] = useState<DialDrag | null>(null)
  const cities = useMemo(() => listDialCities(timeZone, now), [timeZone, now])

  if (now && timeZone && !drag && timeZone !== settledTimeZone) {
    setSettledTimeZone(timeZone)
    setPosition(
      position + shortestTurn(position, timeZoneOffsetHours(timeZone, now))
    )
  }

  function settleOn(city: DialCity) {
    setPosition(position + shortestTurn(position, city.offsetHours))
    setSettledTimeZone(city.timeZone)
    if (city.timeZone !== timeZone) onSelect(city.timeZone)
  }

  function onPointerDown(event: React.PointerEvent<SVGSVGElement>) {
    if (!cities.length || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({
      startAngle: pointerAngle(event),
      startPosition: position,
      hasMoved: false,
    })
  }

  function onPointerMove(event: React.PointerEvent<SVGSVGElement>) {
    if (!drag) return
    const turnedDegrees = pointerAngle(event) - drag.startAngle
    if (!drag.hasMoved && Math.abs(turnedDegrees) < DIAL_DRAG_THRESHOLD_DEGREES)
      return
    if (!drag.hasMoved) setDrag({ ...drag, hasMoved: true })
    setPosition(drag.startPosition - turnedDegrees / DEGREES_PER_HOUR)
  }

  function onPointerUp(event: React.PointerEvent<SVGSVGElement>) {
    if (!drag) return
    const target = drag.hasMoved
      ? position
      : position + pointerAngle(event) / DEGREES_PER_HOUR
    setDrag(null)
    settleOn(nearestCity(cities, target))
  }

  function onPointerCancel() {
    if (!drag) return
    setDrag(null)
    setPosition(drag.startPosition)
  }

  const isDragging = !!drag?.hasMoved
  const shownTimeZone =
    isDragging && cities.length
      ? nearestCity(cities, position).timeZone
      : timeZone

  return {
    cities,
    position,
    isDragging,
    shownTimeZone,
    dialProps: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  }
}
