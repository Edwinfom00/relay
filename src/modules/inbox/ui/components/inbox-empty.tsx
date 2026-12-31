import { MailboxIcon, MailOpenIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

type InboxEmptyProps = {
  title: string
  description: string
  hasMailbox: boolean
}

export function InboxEmpty({
  title,
  description,
  hasMailbox,
}: InboxEmptyProps) {
  const t = useTranslations("inbox")

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon" className="rounded-md">
          {hasMailbox ? <MailOpenIcon /> : <MailboxIcon />}
        </EmptyMedia>
        <EmptyTitle>{hasMailbox ? title : t("noMailboxTitle")}</EmptyTitle>
        <EmptyDescription>
          {hasMailbox ? description : t("noMailboxDescription")}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
