"use client"

import { useEffect } from "react"
import type {
  MailContact,
  ReplyMode,
  WorkspaceStamp,
} from "@/modules/inbox/@types"
import { useComposeReply } from "@/modules/inbox/hooks/use-compose-reply"
import type { ConversationEntry } from "@/modules/inbox/hooks/use-conversation"
import { ComposeReplyForm } from "./compose-reply-form"
import { FoldedReply } from "./folded-reply"

type ReplyComposerProps = {
  entry: ConversationEntry
  mode: ReplyMode
  address: string
  workspace: WorkspaceStamp
  people: MailContact[]
  isExpanded: boolean
  requests: number
  onModeChange: (mode: ReplyMode) => void
  onFold: () => void
  onResume: () => void
  onDiscard: () => void
  onSent: () => void
}

export function ReplyComposer({
  entry,
  mode,
  address,
  workspace,
  people,
  isExpanded,
  requests,
  onModeChange,
  onFold,
  onResume,
  onDiscard,
  onSent,
}: ReplyComposerProps) {
  const { discard, ...reply } = useComposeReply({ entry, mode, onSent })
  const { editor } = reply

  useEffect(() => {
    if (!editor || !isExpanded) return
    editor.commands.focus(undefined, { scrollIntoView: false })
  }, [editor, isExpanded, requests])

  return (
    <>
      {!isExpanded && (
        <FoldedReply
          mode={mode}
          workspace={workspace}
          subject={reply.values.subject}
          draftStatus={reply.draftStatus}
          onResume={onResume}
        />
      )}
      <div
        hidden={!isExpanded}
        className="motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-4"
      >
        <ComposeReplyForm
          {...reply}
          id={`composer-${entry.mail.id}`}
          mode={mode}
          address={address}
          workspace={workspace}
          answered={entry.mail.sender}
          people={people}
          onModeChange={onModeChange}
          onFold={onFold}
          onDiscard={() => {
            void discard()
            onDiscard()
          }}
        />
      </div>
    </>
  )
}
