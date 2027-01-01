import { MAIL_FOLDER_ICONS } from "@/components/shared/folder-icons"
import type { FolderIcon } from "@/lib/mail-folders"
import { cn } from "@/lib/utils"

type FolderArtProps = {
  icon: FolderIcon
  letters: number
}

const LETTER_CLASS_NAME =
  "fill-background stroke-border transition-transform duration-500 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none"

const LETTER_LINE_CLASS_NAME = "fill-muted-foreground/40"

export function FolderArt({ icon, letters }: FolderArtProps) {
  const Icon = MAIL_FOLDER_ICONS[icon]

  return (
    <span
      aria-hidden="true"
      className="relative flex size-16 shrink-0 -rotate-3 sm:size-20"
    >
      <svg viewBox="0 0 80 80" className="size-full overflow-visible">
        <path
          d="M6 24a6 6 0 0 1 6-6h17a6 6 0 0 1 4.6 2.2L38 25h30a6 6 0 0 1 6 6v35a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6Z"
          className="fill-showcase"
        />
        <g
          className={cn(
            LETTER_CLASS_NAME,
            letters > 1 ? "-translate-y-3 rotate-6" : "translate-y-4"
          )}
          style={{ transformOrigin: "40px 50px" }}
        >
          <rect x="18" y="22" width="48" height="32" rx="3" />
        </g>
        <g
          className={cn(
            LETTER_CLASS_NAME,
            letters > 0 ? "-translate-y-1 -rotate-3" : "translate-y-4"
          )}
          style={{ transformOrigin: "40px 50px" }}
        >
          <rect x="14" y="22" width="50" height="32" rx="3" />
          <rect
            x="20"
            y="28"
            width="22"
            height="2.5"
            rx="1.25"
            stroke="none"
            className={LETTER_LINE_CLASS_NAME}
          />
          <rect
            x="20"
            y="33"
            width="14"
            height="2.5"
            rx="1.25"
            stroke="none"
            className={LETTER_LINE_CLASS_NAME}
          />
        </g>
        <rect
          x="6"
          y="38"
          width="68"
          height="34"
          rx="6"
          className="fill-secondary"
        />
      </svg>
      <span
        key={icon}
        className="absolute inset-x-0 top-[48%] bottom-[10%] flex items-center justify-center text-secondary-foreground motion-safe:animate-stamp-press [&>svg]:size-5 sm:[&>svg]:size-6"
      >
        <Icon />
      </span>
    </span>
  )
}
