import {
  ArchiveIcon,
  FileTextIcon,
  InboxIcon,
  OctagonAlertIcon,
  SendIcon,
  StarIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react"
import type { MailSection } from "@/lib/mail-sections"

export const MAIL_SECTION_ICONS: Record<MailSection, LucideIcon> = {
  inbox: InboxIcon,
  starred: StarIcon,
  drafts: FileTextIcon,
  sent: SendIcon,
  archive: ArchiveIcon,
  spam: OctagonAlertIcon,
  bin: Trash2Icon,
}
