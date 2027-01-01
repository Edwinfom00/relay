"use client"

import { useCallback } from "react"
import { useQueryClient } from "@tanstack/react-query"
import type { Conversation, ReplyDraft } from "@/modules/inbox/@types"
import { useSavedDraft } from "@/modules/inbox/hooks/use-saved-draft"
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

export function useReplyDraft({
  messageId,
  draft,
  isEmpty,
  isSaved,
}: UseReplyDraftOptions) {
  const queryClient = useQueryClient()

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

  const canSave = useCallback(
    (kept: ReplyDraft) =>
      saveReplyDraftSchema.safeParse({ ...kept, messageId }).success,
    [messageId]
  )
  const saveDraft = useCallback(
    (kept: ReplyDraft) => saveReplyDraftAction({ ...kept, messageId }),
    [messageId]
  )
  const discardDraft = useCallback(
    () => discardReplyDraftAction({ messageId }),
    [messageId]
  )

  return useSavedDraft({
    draft,
    isEmpty,
    isStored: isSaved,
    canSave,
    saveDraft,
    discardDraft,
    remember,
  })
}
