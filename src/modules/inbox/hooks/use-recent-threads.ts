"use client"

import { useSyncExternalStore } from "react"
import type { ThreadItem } from "@/modules/inbox/@types"
import { RECENT_THREADS_MAX } from "@/modules/inbox/constants/command"

const NO_THREADS: ThreadItem[] = []

const listeners = new Set<() => void>()

let recentThreads = NO_THREADS

function change(threads: ThreadItem[]) {
  recentThreads = threads
  listeners.forEach((notify) => notify())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function rememberThread(thread: ThreadItem) {
  change(
    [thread, ...recentThreads.filter(({ id }) => id !== thread.id)].slice(
      0,
      RECENT_THREADS_MAX
    )
  )
}

export function forgetRecentThreads() {
  change(NO_THREADS)
}

export function useRecentThreads() {
  return useSyncExternalStore(
    subscribe,
    () => recentThreads,
    () => NO_THREADS
  )
}
