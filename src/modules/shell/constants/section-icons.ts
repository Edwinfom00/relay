import {
  ArchiveIcon,
  FileTextIcon,
  InboxIcon,
  OctagonAlertIcon,
  SendIcon,
  StarIcon,
  Trash2Icon,
} from "lucide-react"
import type { MailSection } from "@/lib/mail-sections"
import type { NavIcon } from "@/modules/shell/@types"

export const SECTION_ICONS: Record<MailSection, NavIcon> = {
  inbox: {
    icon: InboxIcon,
    motion: "group-hover/menu-button:translate-y-0.5",
  },
  starred: {
    icon: StarIcon,
    motion: "group-hover/menu-button:rotate-72",
  },
  drafts: {
    icon: FileTextIcon,
    motion: "group-hover/menu-button:-rotate-6",
  },
  sent: {
    icon: SendIcon,
    motion:
      "group-hover/menu-button:translate-x-0.5 group-hover/menu-button:-translate-y-0.5",
  },
  archive: {
    icon: ArchiveIcon,
    motion: "group-hover/menu-button:translate-y-0.5",
  },
  spam: {
    icon: OctagonAlertIcon,
    motion: "group-hover/menu-button:rotate-12",
  },
  bin: {
    icon: Trash2Icon,
    motion: "group-hover/menu-button:-rotate-12",
  },
}
