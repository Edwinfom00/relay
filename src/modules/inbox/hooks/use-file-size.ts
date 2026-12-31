"use client"

import { useFormatter } from "next-intl"

const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte"] as const

const STEP = 1_000

export function useFileSize() {
  const format = useFormatter()

  return (bytes: number) => {
    const power = Math.min(
      bytes > 0 ? Math.floor(Math.log(bytes) / Math.log(STEP)) : 0,
      UNITS.length - 1
    )
    return format.number(bytes / STEP ** power, {
      style: "unit",
      unit: UNITS[power],
      unitDisplay: "short",
      maximumFractionDigits: power > 1 ? 1 : 0,
    })
  }
}
