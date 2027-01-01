import {
  AlarmClockIcon,
  ArchiveIcon,
  CalendarClockIcon,
  FileTextIcon,
  InboxIcon,
  OctagonAlertIcon,
  ReplyIcon,
  SendIcon,
  StarIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react"
import type { MailSection } from "@/lib/mail-sections"

export const MAIL_SECTION_ICONS: Record<MailSection, LucideIcon> = {
  inbox: InboxIcon,
  "needs-reply": ReplyIcon,
  starred: StarIcon,
  drafts: FileTextIcon,
  sent: SendIcon,
  snoozed: AlarmClockIcon,
  scheduled: CalendarClockIcon,
  archive: ArchiveIcon,
  spam: OctagonAlertIcon,
  bin: Trash2Icon,
}
