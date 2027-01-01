import {
  ArrowDownIcon,
  ArrowUpIcon,
  CornerDownLeftIcon,
  DeleteIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

type CommandHintsProps = {
  canGoBack: boolean
}

const HINT_CLASS_NAME = "flex items-center gap-1.5"

export function CommandHints({ canGoBack }: CommandHintsProps) {
  const t = useTranslations("inbox.command.hints")

  return (
    <div className="app-meta flex h-10 shrink-0 items-center gap-4 border-t px-4 text-muted-foreground max-md:hidden">
      <span className={HINT_CLASS_NAME}>
        <KbdGroup>
          <Kbd>
            <ArrowUpIcon />
          </Kbd>
          <Kbd>
            <ArrowDownIcon />
          </Kbd>
        </KbdGroup>
        {t("move")}
      </span>
      <span className={HINT_CLASS_NAME}>
        <Kbd>
          <CornerDownLeftIcon />
        </Kbd>
        {t("open")}
      </span>
      {canGoBack && (
        <span className={HINT_CLASS_NAME}>
          <Kbd>
            <DeleteIcon />
          </Kbd>
          {t("back")}
        </span>
      )}
      <span className={`${HINT_CLASS_NAME} ml-auto`}>
        <Kbd>Esc</Kbd>
        {t("close")}
      </span>
    </div>
  )
}
