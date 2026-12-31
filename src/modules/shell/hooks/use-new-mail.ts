"use client"

import { useEffect, useRef } from "react"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { MAIL_POLL_MS } from "@/modules/shell/constants"
import { readLastMailChangeAction } from "@/modules/shell/server/actions"

export function useNewMail(workspaceId: string, initialChange: number) {
  const router = useRouter()
  const { data: lastChange } = useQuery({
    queryKey: ["shell", "last-mail-change", workspaceId],
    queryFn: () => readLastMailChangeAction(),
    initialData: initialChange,
    staleTime: MAIL_POLL_MS,
    gcTime: 0,
    refetchInterval: MAIL_POLL_MS,
  })
  const shownChange = useRef(initialChange)

  useEffect(() => {
    if (lastChange <= shownChange.current) return
    shownChange.current = lastChange
    router.refresh()
  }, [router, lastChange])
}
