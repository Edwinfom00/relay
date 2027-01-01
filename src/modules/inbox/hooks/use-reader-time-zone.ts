"use client"

import { createContext, use } from "react"
import { detectTimeZone } from "@/lib/time-zone"

export const ReaderTimeZone = createContext<string | undefined>(undefined)

export function useReaderTimeZone() {
  return use(ReaderTimeZone) ?? detectTimeZone()
}
