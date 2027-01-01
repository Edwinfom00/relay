"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import type { Conversation, ReplyDraft } from "@/modules/inbox/@types"
import { DRAFT_SAVE_DELAY_MS } from "@/modules/inbox/constants/reading"
import {
  discardReplyDraftAction,
  saveReplyDraftAction,
} from "@/modules/inbox/server/actions"
import { saveReplyDraftSchema } from "@/modules/inbox/validators/reply-draft"

type UseReplyDraftOptions = {
  messageId: string
  draft: ReplyDraft
  isEmpty: boolean
  isSaved: boolean
}

type DraftStatus = "idle" | "saving" | "saved" | "failed" | "tooLarge"

export function useReplyDraft({
  messageId,
  draft,
  isEmpty,
  isSaved,
}: UseReplyDraftOptions) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<DraftStatus>(isSaved ? "saved" : "idle")
  const serialized = JSON.stringify(draft)
  const savedRef = useRef(serialized)
  const pendingRef = useRef<string>(undefined)
  const isStoredRef = useRef(isSaved)
  const isHeldRef = useRef(false)

  const remember = useCallback(
    (kept: ReplyDraft | null) => {
      const conversations = { queryKey: ["inbox", "conversation"] }
      void queryClient.cancelQueries(conversations)
      queryClient.setQueriesData<Conversation>(
        conversations,
        (conversation) =>
          conversation && {
            ...conversation,
            mails: conversation.mails.map((mail) =>
              mail.id === messageId ? { ...mail, draft: kept } : mail
            ),
          }
      )
    },
    [queryClient, messageId]
  )

  const save = useCallback(async () => {
    const pending = pendingRef.current
    if (pending === undefined || isHeldRef.current) return
    pendingRef.current = undefined

    const kept: ReplyDraft = JSON.parse(pending)
    const values = { ...kept, messageId }
    remember(kept)
    if (!saveReplyDraftSchema.safeParse(values).success) {
      setStatus("tooLarge")
      return
    }

    setStatus("saving")
    savedRef.current = pending
    isStoredRef.current = true
    const result = await saveReplyDraftAction(values).catch(() => undefined)
    if (!result?.ok && savedRef.current === pending) savedRef.current = ""
    if (pendingRef.current === undefined) {
      setStatus(result?.ok ? "saved" : "failed")
    }
  }, [messageId, remember])

  useEffect(() => {
    if (serialized === savedRef.current) {
      pendingRef.current = undefined
      return
    }
    if (isEmpty && !isStoredRef.current) {
      pendingRef.current = undefined
      return
    }
    pendingRef.current = serialized
    const timer = setTimeout(() => void save(), DRAFT_SAVE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [serialized, isEmpty, save])

  useEffect(() => {
    function saveWhenHidden() {
      if (document.visibilityState === "hidden") void save()
    }

    document.addEventListener("visibilitychange", saveWhenHidden)
    return () => {
      document.removeEventListener("visibilitychange", saveWhenHidden)
      void save()
    }
  }, [save])

  function hold() {
    isHeldRef.current = true
  }

  function release() {
    isHeldRef.current = false
    void save()
  }

  function forget() {
    hold()
    pendingRef.current = undefined
    isStoredRef.current = false
    remember(null)
  }

  async function discard() {
    const isStored = isStoredRef.current
    forget()
    if (!isStored) return true
    const result = await discardReplyDraftAction({ messageId }).catch(
      () => undefined
    )
    return !!result?.ok
  }

  return { status, discard, hold, release, forget }
}
