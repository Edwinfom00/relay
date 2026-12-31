"use client"

import { useState } from "react"
import { useQueries, useQuery } from "@tanstack/react-query"
import { useLocale } from "next-intl"
import type {
  Conversation,
  ConversationMail,
  MailContent,
  ReplyMode,
  ThreadItem,
} from "@/modules/inbox/@types"
import {
  CONVERSATION_IDS_MAX,
  CONVERSATIONS_API_ROUTE,
  MESSAGES_API_ROUTE,
  OPEN_MAILS_MAX,
} from "@/modules/inbox/constants/reading"

async function fetchJson<TData>(
  url: string,
  signal: AbortSignal
): Promise<TData> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

function conversationUrl(mailIds: string[]) {
  const params = new URLSearchParams(mailIds.map((id) => ["mail", id]))
  return `${CONVERSATIONS_API_ROUTE}?${params}`
}

export function useConversation({ id, bundled }: ThreadItem) {
  const locale = useLocale()
  const isBundle = bundled.length > 0
  const mailIds = isBundle
    ? bundled.slice(0, CONVERSATION_IDS_MAX).map((mail) => mail.id)
    : [id]
  const [toggled, setToggled] = useState<Record<string, boolean>>({})
  const [replies, setReplies] = useState<Record<string, ReplyMode | null>>({})
  const [requestedId, setRequestedId] = useState<string>()
  const [isReplyFolded, setIsReplyFolded] = useState(true)
  const [replyRequests, setReplyRequests] = useState(0)

  const query = useQuery({
    queryKey: ["inbox", "conversation", locale, ...mailIds],
    queryFn: ({ signal }) =>
      fetchJson<Conversation>(conversationUrl(mailIds), signal),
    retry: 1,
  })

  const newestFirst = query.data?.mails ?? []
  const mails = isBundle ? newestFirst : newestFirst.toReversed()
  const openByDefault = newestFirst
    .slice(0, isBundle ? 1 : OPEN_MAILS_MAX)
    .map((mail) => mail.id)

  function isOpen(mailId: string) {
    return (
      toggled[mailId] ??
      (openByDefault.includes(mailId) ||
        newestFirst.some((mail) => mail.id === mailId && !!mail.draft))
    )
  }

  function replyModeOf(mail: ConversationMail) {
    return replies[mail.id] === undefined ? mail.draft?.mode : replies[mail.id]
  }

  const answeredIds = mails.filter(replyModeOf).map((mail) => mail.id)
  const activeReplyId =
    answeredIds.find((mailId) => mailId === requestedId) ?? answeredIds.at(-1)

  const contents = useQueries({
    queries: mails.map((mail) => ({
      queryKey: ["inbox", "content", mail.id],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        fetchJson<MailContent>(
          `${MESSAGES_API_ROUTE}/${encodeURIComponent(mail.id)}`,
          signal
        ),
      enabled: isOpen(mail.id),
      staleTime: Infinity,
      retry: 1,
    })),
  })

  function setOpen(mailId: string, opens: boolean) {
    setToggled((current) => ({ ...current, [mailId]: opens }))
  }

  function setEveryOpen(opens: boolean) {
    setToggled(Object.fromEntries(mails.map((mail) => [mail.id, opens])))
  }

  function startReply(mailId: string, mode: ReplyMode) {
    setOpen(mailId, true)
    setReplies((current) => ({ ...current, [mailId]: mode }))
    openReply(mailId)
  }

  function openReply(mailId?: string) {
    setRequestedId(mailId)
    setIsReplyFolded(false)
    setReplyRequests((count) => count + 1)
  }

  function discardReply(mailId: string) {
    setReplies((current) => ({ ...current, [mailId]: null }))
    setIsReplyFolded(true)
  }

  return {
    conversation: query.data,
    hasFailed: query.isError && !query.data,
    retry: () => void query.refetch(),
    mails: mails.map((mail, index) => {
      const content = contents[index]
      return {
        mail,
        content: content?.data,
        hasContentFailed: !!content?.isError && !content.data,
        isRetrying: !!content?.isFetching,
        retryContent: () => void content?.refetch(),
        files: content?.data?.files ?? mail.files,
        isOpen: isOpen(mail.id),
        replyMode: replyModeOf(mail),
      }
    }),
    newest: newestFirst.find((mail) => !mail.isDraft) ?? newestFirst[0],
    setOpen,
    setEveryOpen,
    activeReplyId,
    isReplyExpanded: !isReplyFolded,
    replyRequests,
    startReply,
    foldReply: () => setIsReplyFolded(true),
    resumeReply: () => openReply(activeReplyId),
    discardReply,
  }
}

export type ConversationState = ReturnType<typeof useConversation>

export type ConversationEntry = ConversationState["mails"][number]
