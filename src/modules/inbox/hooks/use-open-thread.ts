"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { OPENED_MAIL_PARAM } from "@/lib/mail-arrival"
import type { ThreadItem } from "@/modules/inbox/@types"
import { rememberThread } from "@/modules/inbox/hooks/use-recent-threads"
import {
  forgetShownThread,
  useShownThread,
} from "@/modules/inbox/hooks/use-shown-thread"

export function useOpenThread(threads: ThreadItem[]) {
  const requestedId = useSearchParams().get(OPENED_MAIL_PARAM)
  const shownThread = useShownThread()
  const [openId, setOpenId] = useState(shownThread?.id ?? requestedId)
  const [keptThread, setKeptThread] = useState(shownThread ?? undefined)
  const [seenThread, setSeenThread] = useState(shownThread)
  const [seenRequest, setSeenRequest] = useState(requestedId)

  if (seenRequest !== requestedId) {
    setSeenRequest(requestedId)
    if (requestedId) setOpenId(requestedId)
  }

  if (seenThread !== shownThread) {
    setSeenThread(shownThread)
    if (shownThread) {
      setOpenId(shownThread.id)
      setKeptThread(shownThread)
    }
  }

  useEffect(() => {
    if (shownThread) forgetShownThread()
  }, [shownThread])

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
  const thread = listed ?? (isKept ? keptThread : undefined)

  useEffect(() => {
    if (thread) rememberThread(thread)
  }, [thread])

  const previous = threads[position - 1]
  const next = threads[position + 1]

  return {
    thread,
    openThread: setOpenId,
    closeThread: () => setOpenId(null),
    openPrevious: previous && (() => setOpenId(previous.id)),
    openNext: next && (() => setOpenId(next.id)),
  }
}

export type OpenThread = ReturnType<typeof useOpenThread>
