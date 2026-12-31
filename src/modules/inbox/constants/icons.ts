import {
  ArchiveIcon,
  AtSignIcon,
  BellIcon,
  InboxIcon,
  MailIcon,
  MailOpenIcon,
  MailQuestionMarkIcon,
  PaperclipIcon,
  ReplyIcon,
  StarIcon,
  TagIcon,
  Trash2Icon,
  TriangleAlertIcon,
  UserRoundIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react"
import type {
  BulkAction,
  InboxCategory,
  ThreadMark,
} from "@/modules/inbox/@types"

export const CATEGORY_ICONS: Record<InboxCategory, LucideIcon> = {
  all: InboxIcon,
  primary: ZapIcon,
  important: TriangleAlertIcon,
  social: UserRoundIcon,
  updates: BellIcon,
  promotions: TagIcon,
}

export const MARK_ICONS: Record<ThreadMark, LucideIcon> = {
  unread: MailIcon,
  read: MailOpenIcon,
  starred: StarIcon,
  important: TriangleAlertIcon,
  attachments: PaperclipIcon,
  toMe: AtSignIcon,
  replied: ReplyIcon,
  unanswered: MailQuestionMarkIcon,
}

export const BULK_ACTION_ICONS: Record<BulkAction, LucideIcon> = {
  read: MailOpenIcon,
  archive: ArchiveIcon,
  delete: Trash2Icon,
}
