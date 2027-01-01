import type { MailProvider } from "@/components/shared/mail-provider-icon"
import type { FolderIcon } from "@/lib/mail-folders"
import type { MailSection } from "@/lib/mail-sections"
import type { ImportState } from "@/lib/sorting-line"
import type {
  NAV_FEATURES,
  SHELL_ERROR_MESSAGES,
  SHELL_VALIDATION_MESSAGES,
} from "@/modules/shell/constants"

export type ShellWorkspace = {
  id: string
  name: string
  logo: string | null
  isPersonal: boolean
  memberCount: number
}

export type ShellUser = {
  id: string
  name: string
  email: string
  image?: string | null
}

export type SectionCounts = Partial<Record<MailSection | "unsent", number>>

export type ShellMailbox = {
  id: string
  name: string | null
  address: string
  provider: MailProvider
}

export type ShellFolder = {
  id: string
  name: string
  mailboxId: string | null
  icon?: FolderIcon
  count?: number
}

export type NotificationAccess = {
  userId: string
  publicKey: string
}

export type NotificationStatus =
  | "unsupported"
  | "blocked"
  | "undecided"
  | "off"
  | "on"

export type Shell = {
  user: ShellUser
  workspaces: ShellWorkspace[]
  activeWorkspaceId: string
  mailboxes: ShellMailbox[]
  folders: ShellFolder[]
  mailboxCounts: Record<string, SectionCounts>
  sync: ImportState | null
  lastMailChange: number
  copiedProviders: MailProvider[]
  notificationAccess?: NotificationAccess
}

export type NavFeature = (typeof NAV_FEATURES)[number]

export type NavIcon = {
  icon: React.ComponentType
  motion: string
}

export type NavItem = {
  id: string
  label: string
  icon: React.ReactNode
  iconMotion?: string
  href?: string
  feature?: NavFeature
  count?: number
  problem?: string
  menu?: React.ReactNode
}

export type ShellErrorMessageKey =
  (typeof SHELL_ERROR_MESSAGES)[keyof typeof SHELL_ERROR_MESSAGES]

export type ShellMessageKey =
  | ShellErrorMessageKey
  | (typeof SHELL_VALIDATION_MESSAGES)[keyof typeof SHELL_VALIDATION_MESSAGES]

export type ShellActionResult<TData = undefined> =
  | { ok: true; data: TData }
  | {
      ok: false
      message: ShellErrorMessageKey
      fieldErrors?: Record<string, string[] | undefined>
    }
