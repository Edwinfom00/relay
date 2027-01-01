"use client"

import { useSyncExternalStore } from "react"
import type { ThreadItem } from "@/modules/inbox/@types"

const listeners = new Set<() => void>()

let shownThread: ThreadItem | null = null

function change(thread: ThreadItem | null) {
  shownThread = thread
  listeners.forEach((notify) => notify())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function showThread(thread: ThreadItem) {
  change(thread)
}

export function forgetShownThread() {
  change(null)
}

export function useShownThread() {
  return useSyncExternalStore(
    subscribe,
    () => shownThread,
    () => null
  )
}
