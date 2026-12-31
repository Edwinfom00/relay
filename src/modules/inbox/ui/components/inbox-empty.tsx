import { MailboxIcon, MailOpenIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

type InboxEmptyProps = {
  title: string
  description: string
  hasMailbox: boolean
  children?: React.ReactNode
}

export function InboxEmpty({
  title,
  description,
  hasMailbox,
  children,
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
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  )
}
