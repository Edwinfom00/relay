import { XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { FILE_CHIP_CLASS_NAME, FileLabel } from "./file-chip"

type RemovableFileProps = {
  name: string
  size: number
  onRemove: () => void
}

export function RemovableFile({ name, size, onRemove }: RemovableFileProps) {
  const t = useTranslations("inbox.reply")

  return (
    <li className={FILE_CHIP_CLASS_NAME}>
      <FileLabel name={name} size={size} />
      <button
        type="button"
        aria-label={t("removeFile", { name })}
        className="rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onRemove}
      >
        <XIcon aria-hidden="true" className="size-3.5" />
      </button>
    </li>
  )
}
