import {
  CalendarIcon,
  FileArchiveIcon,
  FileCodeIcon,
  FileIcon,
  FileImageIcon,
  FileMusicIcon,
  FilePlayIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  MailIcon,
  PresentationIcon,
  type LucideIcon,
} from "lucide-react"

export const FILE_ICONS: [RegExp, LucideIcon][] = [
  [/\.(?:png|jpe?g|gif|webp|avif|svg|heic|bmp|tiff?)$/i, FileImageIcon],
  [/\.(?:xlsx?|csv|ods|numbers|tsv)$/i, FileSpreadsheetIcon],
  [/\.(?:pptx?|odp|key)$/i, PresentationIcon],
  [/\.(?:pdf|docx?|odt|rtf|txt|md|pages)$/i, FileTextIcon],
  [/\.(?:zip|rar|7z|tar|gz|bz2)$/i, FileArchiveIcon],
  [/\.(?:[jt]sx?|json|html?|css|py|rb|go|rs|java|sql|sh|ya?ml|xml|php)$/i, FileCodeIcon],
  [/\.(?:mp3|wav|m4a|ogg|flac)$/i, FileMusicIcon],
  [/\.(?:mp4|mov|webm|avi|mkv)$/i, FilePlayIcon],
  [/\.(?:ics|vcs)$/i, CalendarIcon],
  [/\.(?:eml|msg)$/i, MailIcon],
]

export const DEFAULT_FILE_ICON = FileIcon
