"use client"

import { useState } from "react"
import { MailPlusIcon, PenLineIcon } from "lucide-react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { Button, buttonVariants } from "@/components/ui/button"
import { writeMail } from "@/hooks/use-mail-composer"
import { useShortcuts } from "@/hooks/use-shortcuts"
import { MAIL_SECTION_ROUTES } from "@/lib/mail-sections"
import { cn } from "@/lib/utils"
import { setupUrl } from "@/lib/workspace-setup"
import type { InboxMailbox, ScheduledGroup } from "@/modules/inbox/@types"
import { READING_KEYS } from "@/modules/inbox/constants/reading"
import { ReaderTimeZone } from "@/modules/inbox/hooks/use-reader-time-zone"
import { ClockPostmark } from "./clock-postmark"
import { InboxEmpty } from "./inbox-empty"
import { InboxFrame } from "./inbox-frame"
import { LetterStack } from "./letter-stack"
import {
  LIST_PANEL_CLASS_NAME,
  MailPanel,
  READING_PANEL_CLASS_NAME,
} from "./mail-panel"
import { MailboxPicker } from "./mailbox-picker"
import { PanelNavigation } from "./panel-navigation"
import { ScheduledLetterPanel } from "./scheduled-letter"
import { ScheduledList } from "./scheduled-list"

type ScheduledDeskProps = {
  groups: ScheduledGroup[]
  mailboxes: InboxMailbox[]
  selectedMailboxId?: string
  timeZone?: string
}

const EMPTY_CLOCK = "2027-01-01T08:00"

export function ScheduledDesk({
  groups,
  mailboxes,
  selectedMailboxId,
  timeZone,
}: ScheduledDeskProps) {
  const t = useTranslations("inbox")
  const [openId, setOpenId] = useState<string>()
  const mails = groups.flatMap((group) => group.mails)
  const position = mails.findIndex(({ id }) => id === openId)
  const mail = mails[position]
  const previous = mail && mails[position - 1]
  const next = mails[position + 1]
  const close = () => setOpenId(undefined)
  const openPrevious = previous && (() => setOpenId(previous.id))
  const openNext = next && (() => setOpenId(next.id))
  const title = t("sections.scheduled.title")
  const hasMailbox = mailboxes.length > 0

  useShortcuts({
    [READING_KEYS.next]: openNext,
    [READING_KEYS.previous]: openPrevious,
    [READING_KEYS.close]: mail && close,
  })

  return (
    <ReaderTimeZone value={timeZone}>
      <InboxFrame>
        <MailPanel
          aria-label={title}
          className={cn(LIST_PANEL_CLASS_NAME, mail && "max-lg:hidden")}
        >
          <header className="flex h-14 shrink-0 flex-col justify-center border-b px-4">
            <h1
              className={cn(
                "truncate",
                mailboxes.length > 1
                  ? "app-heading leading-tight"
                  : "app-title"
              )}
            >
              {title}
            </h1>
            {mailboxes.length > 1 && (
              <MailboxPicker
                section="scheduled"
                selectedId={selectedMailboxId ?? ""}
                mailboxes={mailboxes}
              />
            )}
          </header>
          <div
            className={cn(
              "flex min-h-0 flex-1 flex-col overflow-y-auto pt-4",
              mails.length > 0 && "mask-b-from-[calc(100%-2.5rem)]"
            )}
          >
            {mails.length > 0 ? (
              <ScheduledList
                groups={groups}
                openId={mail?.id}
                taggedMailboxes={
                  mailboxes.length > 1 && !selectedMailboxId ? mailboxes : []
                }
                onOpen={setOpenId}
              />
            ) : (
              <InboxEmpty
                hasMailbox={hasMailbox}
                title={t("sections.scheduled.emptyTitle")}
                description={t("sections.scheduled.emptyDescription")}
                art={<ClockPostmark localTime={EMPTY_CLOCK} className="h-20 w-36" />}
              >
                {hasMailbox ? (
                  <Button
                    variant="outline"
                    className="rounded-md"
                    onClick={() => writeMail()}
                  >
                    <PenLineIcon data-icon="inline-start" />
                    {t("command.newEmail")}
                  </Button>
                ) : (
                  <Link
                    href={setupUrl(MAIL_SECTION_ROUTES.scheduled, {
                      setup: "connect",
                    })}
                    className={cn(buttonVariants(), "rounded-md")}
                  >
                    <MailPlusIcon data-icon="inline-start" />
                    {t("connectMailbox")}
                  </Link>
                )}
              </InboxEmpty>
            )}
          </div>
        </MailPanel>
        <MailPanel
          aria-label={t("schedule.mail")}
          className={cn(READING_PANEL_CLASS_NAME, !mail && "max-lg:hidden")}
        >
          {mail ? (
            <ScheduledLetterPanel
              key={mail.id}
              mail={mail}
              address={
                mailboxes.find(({ id }) => id === mail.mailboxId)?.address
              }
              navigation={
                <PanelNavigation
                  onClose={close}
                  onPrevious={openPrevious}
                  onNext={openNext}
                />
              }
            />
          ) : (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-8 overflow-y-auto p-6 text-center">
              <LetterStack />
              <div className="flex w-full max-w-sm flex-col items-center gap-2">
                <h2 className="app-title text-balance">
                  {t("schedule.chooseTitle")}
                </h2>
                <p className="app-body text-balance text-muted-foreground">
                  {t("schedule.chooseDescription")}
                </p>
              </div>
            </div>
          )}
        </MailPanel>
      </InboxFrame>
    </ReaderTimeZone>
  )
}
