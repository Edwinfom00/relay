"use client"

import { useQuery } from "@tanstack/react-query"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ScheduledItem, ScheduledLetter } from "@/modules/inbox/@types"
import { SCHEDULED_MAILS_API_ROUTE } from "@/modules/inbox/constants/scheduling"
import { DatePostmark } from "./date-postmark"
import { FILE_CHIP_CLASS_NAME, FileLabel } from "./file-chip"
import { MailFrame } from "./mail-frame"
import { ScheduledActions } from "./scheduled-actions"
import { ScheduledStatus } from "./scheduled-status"

type ScheduledLetterPanelProps = {
  mail: ScheduledItem
  address?: string
  navigation: React.ReactNode
}

async function fetchLetter(
  id: string,
  signal: AbortSignal
): Promise<ScheduledLetter> {
  const response = await fetch(`${SCHEDULED_MAILS_API_ROUTE}/${id}`, { signal })
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

export function ScheduledLetterPanel({
  mail,
  address,
  navigation,
}: ScheduledLetterPanelProps) {
  const t = useTranslations("inbox")
  const { data: letter, isError, refetch } = useQuery({
    queryKey: ["inbox", "scheduled", mail.id, mail.savedAt],
    queryFn: ({ signal }) => fetchLetter(mail.id, signal),
    staleTime: Infinity,
    retry: 1,
  })
  const people = [
    { label: t("reply.to"), addresses: mail.to },
    { label: t("reply.cc"), addresses: mail.cc },
    { label: t("reply.bcc"), addresses: mail.bcc },
  ].filter(({ addresses }) => addresses.length > 0)

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-1 border-b px-3">
        {navigation}
        <ScheduledActions mail={mail} />
      </header>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="@container flex shrink-0 items-center gap-6 px-5 py-5">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <h2 className="app-title text-pretty wrap-anywhere">
              {mail.subject}
            </h2>
            <dl className="app-body grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
              {address && (
                <>
                  <dt className="text-muted-foreground">{t("compose.from")}</dt>
                  <dd className="wrap-anywhere">{address}</dd>
                </>
              )}
              {people.map(({ label, addresses }) => (
                <div key={label} className="contents">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="wrap-anywhere">{addresses.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </div>
          <DatePostmark key={mail.sendsAt} date={mail.postmark} />
        </div>
        <ScheduledStatus mail={mail} />
        <div className="flex flex-col gap-4 px-5 py-5">
          {letter && (
            <MailFrame
              title={mail.subject}
              html={letter.html}
              isDesigned={letter.isDesigned}
              showsRemoteImages={!mail.isAnswer}
              showsHistory
            />
          )}
          {!letter && !isError && (
            <div role="status" className="flex flex-col gap-2.5 py-1">
              <span className="sr-only">{t("reading.loading")}</span>
              <Skeleton className="h-3.5 w-full rounded-md" />
              <Skeleton className="h-3.5 w-11/12 rounded-md" />
              <Skeleton className="h-3.5 w-3/5 rounded-md" />
            </div>
          )}
          {!letter && isError && (
            <div role="alert" className="flex flex-col items-start gap-3">
              <p className="app-body text-muted-foreground">
                {t("schedule.loadFailed")}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="rounded-md"
                onClick={() => void refetch()}
              >
                {t("search.retry")}
              </Button>
            </div>
          )}
          {mail.files.length > 0 && (
            <ul
              aria-label={t("marks.attachments")}
              className="flex flex-wrap gap-2"
            >
              {mail.files.map(({ name, size }, index) => (
                <li key={`${index} ${name}`} className={FILE_CHIP_CLASS_NAME}>
                  <FileLabel name={name} size={size} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
