"use client"

import { useEffect, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import {
  FINISHED_STATUSES,
  LIVE_STATUSES,
  type ImportState,
} from "@/lib/sorting-line"
import { SYNC_FAREWELL_MS, SYNC_POLL_MS } from "@/modules/shell/constants"
import { readSyncStateAction } from "@/modules/shell/server/actions"

export function useSyncState(workspaceId: string, initialState: ImportState) {
  const router = useRouter()
  const [isVisible, setIsVisible] = useState(
    !FINISHED_STATUSES.includes(initialState.status)
  )
  const { data: state } = useQuery({
    queryKey: ["shell", "sync", workspaceId],
    queryFn: async () => (await readSyncStateAction()) ?? initialState,
    initialData: initialState,
    enabled: isVisible,
    staleTime: SYNC_POLL_MS,
    gcTime: 0,
    refetchInterval: ({ state: { data } }) =>
      data && LIVE_STATUSES.includes(data.status) ? SYNC_POLL_MS : false,
  })
  const { status } = state
  const shownStatus = useRef(status)
  const isFinished = FINISHED_STATUSES.includes(status)

  useEffect(() => {
    if (shownStatus.current === status) return
    shownStatus.current = status
    router.refresh()
  }, [router, status])

  useEffect(() => {
    if (!isFinished) return
    const farewell = setTimeout(() => setIsVisible(false), SYNC_FAREWELL_MS)
    return () => clearTimeout(farewell)
  }, [isFinished])

  return { state, isVisible }
}
