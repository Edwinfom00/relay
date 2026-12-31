import { PaperclipIcon, StarIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import type { ThreadItem } from "@/modules/inbox/@types"
import { CATEGORY_ICONS } from "@/modules/inbox/constants/icons"

type ThreadMarksProps = {
  thread: ThreadItem
}

export function ThreadMarks({ thread }: ThreadMarksProps) {
  const t = useTranslations("inbox")
  const { hasAttachments, isStarred, categories } = thread

  return (
    <span className="flex shrink-0 items-center gap-1.5 text-muted-foreground [&_svg]:size-3.5">
      {hasAttachments && (
        <span title={t("marks.attachments")}>
          <PaperclipIcon aria-hidden="true" />
          <span className="sr-only">{t("marks.attachments")}</span>
        </span>
      )}
      {categories.map((category) => {
        const Icon = CATEGORY_ICONS[category]
        return (
          <span
            key={category}
            title={t(`categories.${category}`)}
            className={cn(
              category === "important" &&
                "text-secondary dark:text-foreground"
            )}
          >
            <Icon aria-hidden="true" />
            <span className="sr-only">{t(`categories.${category}`)}</span>
          </span>
        )
      })}
      {isStarred && (
        <span title={t("marks.starred")} className="text-foreground">
          <StarIcon aria-hidden="true" className="fill-current" />
          <span className="sr-only">{t("marks.starred")}</span>
        </span>
      )}
    </span>
  )
}
