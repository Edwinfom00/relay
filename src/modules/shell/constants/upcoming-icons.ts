import {
  AlarmClockIcon,
  CalendarClockIcon,
  LifeBuoyIcon,
  ReplyIcon,
  SearchIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
  WorkflowIcon,
} from "lucide-react"
import { RelayMark } from "@/components/shared/relay-mark"
import type { NavFeature, NavIcon } from "@/modules/shell/@types"

export const UPCOMING_ICONS: Record<NavFeature, NavIcon> = {
  search: { icon: SearchIcon, motion: "group-hover/menu-button:-rotate-12" },
  snoozed: { icon: AlarmClockIcon, motion: "group-hover/menu-button:rotate-12" },
  scheduled: {
    icon: CalendarClockIcon,
    motion: "group-hover/menu-button:-translate-y-0.5",
  },
  needsReply: {
    icon: ReplyIcon,
    motion: "group-hover/menu-button:-translate-x-0.5",
  },
  assistant: {
    icon: SparklesIcon,
    motion: "group-hover/menu-button:rotate-12",
  },
  approvals: {
    icon: ShieldCheckIcon,
    motion: "group-hover/menu-button:-translate-y-0.5",
  },
  automations: {
    icon: WorkflowIcon,
    motion: "group-hover/menu-button:rotate-6",
  },
  agents: { icon: RelayMark, motion: "group-hover/menu-button:-translate-y-0.5" },
  recruitment: {
    icon: UsersIcon,
    motion: "group-hover/menu-button:translate-x-0.5",
  },
  settings: {
    icon: SettingsIcon,
    motion: "group-hover/menu-button:rotate-60",
  },
  support: { icon: LifeBuoyIcon, motion: "group-hover/menu-button:rotate-45" },
}
