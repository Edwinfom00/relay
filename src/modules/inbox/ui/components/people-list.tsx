"use client"

import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { MailContact } from "@/modules/inbox/@types"
import { LISTED_PEOPLE_MAX } from "@/modules/inbox/constants/reading"
import { ContactChip } from "./contact-chip"
import { SenderAvatar } from "./sender-avatar"

type PeopleListProps = {
  people: MailContact[]
}

export function PeopleList({ people }: PeopleListProps) {
  const t = useTranslations("inbox.reading")
  const listed = people.slice(0, LISTED_PEOPLE_MAX)
  const others = people.slice(LISTED_PEOPLE_MAX)

  return (
    <div
      role="group"
      aria-label={t("people")}
      className="flex min-w-0 flex-wrap items-center gap-1.5"
    >
      {listed.map((contact) => (
        <ContactChip key={contact.address} contact={contact} />
      ))}
      {others.length > 0 && (
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="sm"
                className="rounded-md text-muted-foreground"
              />
            }
          >
            {t("morePeople", { count: others.length })}
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className="max-h-80 overflow-y-auto rounded-md"
          >
            <ul className="flex flex-col gap-2">
              {others.map(({ name, address, logo }) => (
                <li key={address} className="flex items-center gap-2.5">
                  <SenderAvatar person={name} logo={logo} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="app-item block truncate">{name}</span>
                    {name !== address && (
                      <span className="app-meta block truncate text-muted-foreground">
                        {address}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}
