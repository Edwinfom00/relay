"use client"

import { ChevronDownIcon } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import type { MailFile } from "@/modules/inbox/@types"
import { FileList } from "./file-list"

type ConversationFilesProps = {
  files: MailFile[]
}

export function ConversationFiles({ files }: ConversationFilesProps) {
  const t = useTranslations("inbox")
  const format = useFormatter()

  return (
    <Collapsible defaultOpen className="flex flex-col gap-2">
      <CollapsibleTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="group/files -ml-2.5 w-fit rounded-md aria-expanded:not-hover:bg-transparent"
          />
        }
      >
        {t("marks.attachments")}
        <span className="font-normal text-muted-foreground tabular-nums">
          [{format.number(files.length)}]
        </span>
        <ChevronDownIcon
          data-icon="inline-end"
          className="text-muted-foreground transition-transform group-aria-expanded/files:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <FileList files={files} label={t("marks.attachments")} />
      </CollapsibleContent>
    </Collapsible>
  )
}
