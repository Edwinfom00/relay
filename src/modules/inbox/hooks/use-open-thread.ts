"use client"

import { useState } from "react"
import type { ThreadItem } from "@/modules/inbox/@types"

export function useOpenThread(threads: ThreadItem[]) {
  const [openId, setOpenId] = useState<string | null>(null)
  const position = threads.findIndex(({ id }) => id === openId)
  const previous = threads[position - 1]
  const next = position < 0 ? undefined : threads[position + 1]

  return {
    thread: threads[position],
    openThread: setOpenId,
    closeThread: () => setOpenId(null),
    openPrevious: previous && (() => setOpenId(previous.id)),
    openNext: next && (() => setOpenId(next.id)),
  }
}

export type OpenThread = ReturnType<typeof useOpenThread>
