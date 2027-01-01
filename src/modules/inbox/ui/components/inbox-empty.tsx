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
  art?: React.ReactNode
  children?: React.ReactNode
}

export function InboxEmpty({
  title,
  description,
  hasMailbox,
  art,
  children,
}: InboxEmptyProps) {
  const t = useTranslations("inbox")

  return (
    <Empty>
      <EmptyHeader>
        {hasMailbox && art ? (
          <EmptyMedia className="mb-4">{art}</EmptyMedia>
        ) : (
          <EmptyMedia variant="icon" className="rounded-md">
            {hasMailbox ? <MailOpenIcon /> : <MailboxIcon />}
          </EmptyMedia>
        )}
        <EmptyTitle>{hasMailbox ? title : t("noMailboxTitle")}</EmptyTitle>
        <EmptyDescription>
          {hasMailbox ? description : t("noMailboxDescription")}
        </EmptyDescription>
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  )
}
