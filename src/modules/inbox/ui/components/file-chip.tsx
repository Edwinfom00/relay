import { createElement } from "react"
import {
  DEFAULT_FILE_ICON,
  FILE_ICONS,
} from "@/modules/inbox/constants/file-icons"
import { useFileSize } from "@/modules/inbox/hooks/use-file-size"

type FileLabelProps = {
  name: string
  size: number
}

export const FILE_CHIP_CLASS_NAME =
  "app-item flex h-8 max-w-full min-w-0 items-center gap-2 rounded-md bg-muted px-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

export function FileLabel({ name, size }: FileLabelProps) {
  const formatSize = useFileSize()
  const icon =
    FILE_ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? DEFAULT_FILE_ICON

  return (
    <>
      {createElement(icon, {
        "aria-hidden": true,
        className: "size-3.5 shrink-0 text-secondary dark:text-foreground",
      })}
      <span className="min-w-0 truncate">{name}</span>
      <span className="shrink-0 font-normal text-muted-foreground tabular-nums">
        {formatSize(size)}
      </span>
    </>
  )
}
