import { MAIL_SECTION_ICONS } from "@/components/shared/mail-section-icons"
import type { MailSection } from "@/lib/mail-sections"
import type { NavIcon } from "@/modules/shell/@types"

export const SECTION_ICONS: Record<MailSection, NavIcon> = {
  inbox: {
    icon: MAIL_SECTION_ICONS.inbox,
    motion: "group-hover/menu-button:translate-y-0.5",
  },
  "needs-reply": {
    icon: MAIL_SECTION_ICONS["needs-reply"],
    motion: "group-hover/menu-button:-translate-x-0.5",
  },
  starred: {
    icon: MAIL_SECTION_ICONS.starred,
    motion: "group-hover/menu-button:rotate-72",
  },
  drafts: {
    icon: MAIL_SECTION_ICONS.drafts,
    motion: "group-hover/menu-button:-rotate-6",
  },
  sent: {
    icon: MAIL_SECTION_ICONS.sent,
    motion:
      "group-hover/menu-button:translate-x-0.5 group-hover/menu-button:-translate-y-0.5",
  },
  snoozed: {
    icon: MAIL_SECTION_ICONS.snoozed,
    motion: "group-hover/menu-button:rotate-12",
  },
  scheduled: {
    icon: MAIL_SECTION_ICONS.scheduled,
    motion: "group-hover/menu-button:-translate-y-0.5",
  },
  archive: {
    icon: MAIL_SECTION_ICONS.archive,
    motion: "group-hover/menu-button:translate-y-0.5",
  },
  spam: {
    icon: MAIL_SECTION_ICONS.spam,
    motion: "group-hover/menu-button:rotate-12",
  },
  bin: {
    icon: MAIL_SECTION_ICONS.bin,
    motion: "group-hover/menu-button:-rotate-12",
  },
}
