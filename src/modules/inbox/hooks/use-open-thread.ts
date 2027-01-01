"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { OPENED_MAIL_PARAM } from "@/lib/mail-arrival"
import type { ThreadItem } from "@/modules/inbox/@types"

export function useOpenThread(threads: ThreadItem[]) {
  const requestedId = useSearchParams().get(OPENED_MAIL_PARAM)
  const [openId, setOpenId] = useState(requestedId)
  const [keptThread, setKeptThread] = useState<ThreadItem>()
  const [seenRequest, setSeenRequest] = useState(requestedId)

  if (seenRequest !== requestedId) {
    setSeenRequest(requestedId)
    if (requestedId) setOpenId(requestedId)
  }

  useEffect(() => {
    if (!requestedId) return
    const url = new URL(window.location.href)
    url.searchParams.delete(OPENED_MAIL_PARAM)
    window.history.replaceState(null, "", url)
  }, [requestedId])

  const position = threads.findIndex(
    ({ id, bundled }) =>
      id === openId || bundled.some((mail) => mail.id === openId)
  )
  const listed = threads[position]
  if (listed && listed !== keptThread) setKeptThread(listed)
  const isKept =
    !!openId &&
    !!keptThread &&
    (keptThread.id === openId ||
      keptThread.bundled.some((mail) => mail.id === openId))
  const previous = threads[position - 1]
  const next = threads[position + 1]

  return {
    thread: listed ?? (isKept ? keptThread : undefined),
    openThread: setOpenId,
    closeThread: () => setOpenId(null),
    openPrevious: previous && (() => setOpenId(previous.id)),
    openNext: next && (() => setOpenId(next.id)),
  }
}

export type OpenThread = ReturnType<typeof useOpenThread>
