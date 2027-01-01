"use client"

import { useTranslations } from "next-intl"
import { MAIL_FOLDER_ICONS } from "@/components/shared/folder-icons"
import { FOLDER_ICONS, type FolderIcon } from "@/lib/mail-folders"

type FolderIconPickerProps = {
  selected: FolderIcon
  disabled: boolean
  onSelect: (icon: FolderIcon) => void
}

export function FolderIconPicker({
  selected,
  disabled,
  onSelect,
}: FolderIconPickerProps) {
  const t = useTranslations("inbox.folderForm")

  return (
    <div
      role="group"
      aria-label={t("iconLabel")}
      className="-ml-1.5 flex flex-wrap items-center gap-0.5"
    >
      {FOLDER_ICONS.map((icon) => {
        const Icon = MAIL_FOLDER_ICONS[icon]
        return (
          <button
            key={icon}
            type="button"
            aria-label={t(`icons.${icon}`)}
            aria-pressed={icon === selected}
            title={t(`icons.${icon}`)}
            disabled={disabled}
            onClick={() => onSelect(icon)}
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 aria-pressed:bg-secondary aria-pressed:text-secondary-foreground [&>svg]:size-4"
          >
            <Icon aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}
