"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { InboxActionResult } from "@/modules/inbox/@types"
import { DRAFT_SAVE_DELAY_MS } from "@/modules/inbox/constants/reading"

type UseSavedDraftOptions<TDraft> = {
  draft: TDraft
  isEmpty: boolean
  isStored: boolean
  canSave: (draft: TDraft) => boolean
  saveDraft: (draft: TDraft) => Promise<InboxActionResult>
  discardDraft: () => Promise<InboxActionResult>
  remember?: (draft: TDraft | null) => void
}

export type DraftStatus = "idle" | "saving" | "saved" | "failed" | "tooLarge"

export function useSavedDraft<TDraft>({
  draft,
  isEmpty,
  isStored,
  canSave,
  saveDraft,
  discardDraft,
  remember,
}: UseSavedDraftOptions<TDraft>) {
  const [status, setStatus] = useState<DraftStatus>(isStored ? "saved" : "idle")
  const serialized = JSON.stringify(draft)
  const savedRef = useRef(serialized)
  const pendingRef = useRef<string>(undefined)
  const isStoredRef = useRef(isStored)
  const isHeldRef = useRef(false)

  const save = useCallback(async () => {
    const pending = pendingRef.current
    if (pending === undefined || isHeldRef.current) return
    pendingRef.current = undefined

    const kept: TDraft = JSON.parse(pending)
    remember?.(kept)
    if (!canSave(kept)) {
      setStatus("tooLarge")
      return
    }

    setStatus("saving")
    savedRef.current = pending
    isStoredRef.current = true
    const result = await saveDraft(kept).catch(() => undefined)
    if (!result?.ok && savedRef.current === pending) savedRef.current = ""
    if (pendingRef.current === undefined) {
      setStatus(result?.ok ? "saved" : "failed")
    }
  }, [canSave, saveDraft, remember])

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
    remember?.(null)
  }

  async function discard() {
    const wasStored = isStoredRef.current
    forget()
    if (!wasStored) return true
    const result = await discardDraft().catch(() => undefined)
    return !!result?.ok
  }

  return { status, save, discard, hold, release, forget }
}
