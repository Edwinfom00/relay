"use client"

import type { Conversation } from "@/modules/inbox/@types"
import type { ConversationState } from "@/modules/inbox/hooks/use-conversation"
import { ReplyActions } from "./reply-actions"
import { ReplyComposer } from "./reply-composer"

type ReplyZoneProps = {
  state: ConversationState
  conversation: Conversation
}

export function ReplyZone({ state, conversation }: ReplyZoneProps) {
  const {
    mails,
    newest,
    activeReplyId,
    isReplyExpanded,
    replyRequests,
    startReply,
    foldReply,
    resumeReply,
    discardReply,
  } = state
  const { address, people } = conversation
  const workspace = conversation.workspace ?? {
    id: address,
    name: address,
    logo: null,
  }

  return (
    <div className="pointer-events-none sticky bottom-0 z-10 mt-auto shrink-0 p-3 before:absolute before:inset-x-0 before:bottom-0 before:h-6 before:bg-background *:pointer-events-auto *:relative dark:md:before:bg-card">
      {mails.map(
        (entry) =>
          entry.replyMode && (
            <div
              key={entry.mail.id}
              hidden={entry.mail.id !== activeReplyId}
            >
              <ReplyComposer
                entry={entry}
                mode={entry.replyMode}
                address={address}
                workspace={workspace}
                people={people}
                isExpanded={
                  isReplyExpanded && entry.mail.id === activeReplyId
                }
                requests={replyRequests}
                onModeChange={(mode) => startReply(entry.mail.id, mode)}
                onFold={foldReply}
                onResume={resumeReply}
                onDiscard={() => discardReply(entry.mail.id)}
                onSent={() => discardReply(entry.mail.id)}
              />
            </div>
          )
      )}
      {!activeReplyId && newest && (
        <div className="rounded-md border bg-background p-2 shadow-lg dark:bg-popover">
          <ReplyActions
            hasShortcuts
            onReply={(mode) => startReply(newest.id, mode)}
          />
        </div>
      )}
    </div>
  )
}
