"use client"

import { useEffect, useRef } from "react"
import type { MailContact, ReplyMode } from "@/modules/inbox/@types"
import { useComposeReply } from "@/modules/inbox/hooks/use-compose-reply"
import type { ConversationEntry } from "@/modules/inbox/hooks/use-conversation"
import { ComposeReplyForm } from "./compose-reply-form"

type ReplyComposerProps = {
  entry: ConversationEntry
  mode: ReplyMode
  address: string
  people: MailContact[]
  onModeChange: (mode: ReplyMode) => void
  onDiscard: () => void
}

export function ReplyComposer({
  entry,
  mode,
  address,
  people,
  onModeChange,
  onDiscard,
}: ReplyComposerProps) {
  const reply = useComposeReply({ entry, mode })
  const composerRef = useRef<HTMLDivElement>(null)
  const { editor, discard } = reply
  const { isReplyRequested } = entry

  useEffect(() => {
    if (!editor || !isReplyRequested) return
    editor.commands.focus(undefined, { scrollIntoView: false })
    composerRef.current?.scrollIntoView({ block: "nearest" })
  }, [editor, isReplyRequested])

  return (
    <div
      ref={composerRef}
      className="scroll-my-4 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
    >
      <ComposeReplyForm
        {...reply}
        id={`composer-${entry.mail.id}`}
        mode={mode}
        address={address}
        answered={entry.mail.sender}
        people={people}
        onModeChange={onModeChange}
        onDiscard={() => {
          void discard()
          onDiscard()
        }}
      />
    </div>
  )
}
