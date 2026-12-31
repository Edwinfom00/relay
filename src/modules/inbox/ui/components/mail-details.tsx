"use client"

import { ChevronDownIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { ConversationMail, MailContact } from "@/modules/inbox/@types"

type MailDetailsProps = {
  mail: ConversationMail
  recipients: string
}

function toLine({ name, address }: MailContact) {
  return name && name !== address ? `${name} <${address}>` : address
}

export function MailDetails({ mail, recipients }: MailDetailsProps) {
  const t = useTranslations("inbox.reading")
  const rows = [
    { label: t("details.from"), lines: [toLine(mail.sender)] },
    { label: t("details.to"), lines: mail.to.map(toLine) },
    { label: t("details.cc"), lines: mail.cc.map(toLine) },
    { label: t("details.date"), lines: [mail.receivedTitle] },
    { label: t("details.subject"), lines: [mail.subject] },
  ].filter(({ lines }) => lines.length > 0)

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="xs"
            aria-label={`${recipients}. ${t("details.show")}`}
            className="max-w-full min-w-0 justify-start rounded-md font-normal text-muted-foreground"
          />
        }
      >
        <span className="truncate">{recipients}</span>
        <ChevronDownIcon />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="max-h-80 w-96 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-md p-4"
      >
        <dl className="app-meta grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          {rows.map(({ label, lines }) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="flex min-w-0 flex-col wrap-anywhere">
                {lines.map((line, index) => (
                  <span key={index}>{line}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </PopoverContent>
    </Popover>
  )
}
