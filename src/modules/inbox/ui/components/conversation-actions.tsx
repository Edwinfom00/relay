"use client"

import {
  ArchiveIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
  EllipsisIcon,
  ExternalLinkIcon,
  FolderPlusIcon,
  MailIcon,
  OctagonAlertIcon,
  PinIcon,
  ReplyIcon,
  ReplyAllIcon,
  StarIcon,
  Trash2Icon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { openFolderDialog } from "@/hooks/use-folder-dialog"
import type { ThreadItem } from "@/modules/inbox/@types"
import type { ConversationState } from "@/modules/inbox/hooks/use-conversation"
import { useThreadAction } from "@/modules/inbox/hooks/use-thread-action"
import { PanelButton } from "./panel-button"
import { SnoozeMenu } from "./snooze-menu"

type ConversationActionsProps = {
  thread: ThreadItem
  state: ConversationState
  onSnoozed: () => void
  onReplyNeeded?: () => void
}

export function ConversationActions({
  thread,
  state,
  onSnoozed,
  onReplyNeeded,
}: ConversationActionsProps) {
  const t = useTranslations("inbox")
  const announce = useThreadAction()
  const { conversation, newest, mails, setEveryOpen, startReply } = state
  const sender = conversation?.people.find(
    ({ isOwn, address }) => !isOwn && address
  )

  return (
    <div className="ml-auto flex items-center gap-1">
      <PanelButton
        label={t("reading.actions.pin")}
        className="max-sm:hidden"
        onClick={() => announce("pin")}
      >
        <PinIcon />
      </PanelButton>
      <Button
        variant="outline"
        disabled={!newest}
        aria-label={t("reply.modes.replyAll")}
        className="mx-1 rounded-md"
        onClick={() => newest && startReply(newest.id, "replyAll")}
      >
        <ReplyAllIcon data-icon="inline-start" />
        <span className="max-sm:hidden">{t("reply.modes.replyAll")}</span>
      </Button>
      <PanelButton
        label={t("reading.actions.star")}
        aria-pressed={thread.isStarred}
        className="aria-pressed:text-foreground aria-pressed:[&_svg]:fill-current"
        onClick={() => announce("star")}
      >
        <StarIcon />
      </PanelButton>
      {thread.isInInbox && (
        <SnoozeMenu hasShortcut threads={[thread]} onDone={onSnoozed} />
      )}
      <PanelButton
        label={t("reading.actions.archive")}
        onClick={() => announce("archive")}
      >
        <ArchiveIcon />
      </PanelButton>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("reading.more")}
              className="rounded-md text-muted-foreground"
            />
          }
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60 rounded-md">
          {mails.length > 1 && (
            <>
              <DropdownMenuItem onClick={() => setEveryOpen(true)}>
                <ChevronsUpDownIcon />
                {t("reading.expandAll")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setEveryOpen(false)}>
                <ChevronsDownUpIcon />
                {t("reading.collapseAll")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          {onReplyNeeded && (
            <DropdownMenuItem onClick={onReplyNeeded}>
              <ReplyIcon />
              {t("replyNeed.mark")}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => announce("markUnread")}>
            <MailIcon />
            {t("reading.actions.markUnread")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => announce("reportSpam")}>
            <OctagonAlertIcon />
            {t("reading.actions.reportSpam")}
          </DropdownMenuItem>
          {sender && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => openFolderDialog({ kind: "create", sender })}
              >
                <FolderPlusIcon />
                {t("folderForm.fromSender")}
              </DropdownMenuItem>
            </>
          )}
          {conversation?.webUrl && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                render={
                  <a
                    href={conversation.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <ExternalLinkIcon />
                {t("reading.openOriginal")}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <PanelButton
        label={t("reading.actions.delete")}
        variant="destructive"
        className="ml-1 text-destructive"
        onClick={() => announce("delete")}
      >
        <Trash2Icon />
      </PanelButton>
    </div>
  )
}
