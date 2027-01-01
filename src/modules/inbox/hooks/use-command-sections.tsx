"use client"

import {
  FolderPlusIcon,
  MailPlusIcon,
  MoonIcon,
  PenLineIcon,
  PlusIcon,
  SearchIcon,
  SunIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import { MAIL_FOLDER_ICONS } from "@/components/shared/folder-icons"
import { MailProviderIcon } from "@/components/shared/mail-provider-icon"
import { MAIL_SECTION_ICONS } from "@/components/shared/mail-section-icons"
import { openFolderDialog } from "@/hooks/use-folder-dialog"
import { writeMail } from "@/hooks/use-mail-composer"
import { useThemeReveal } from "@/hooks/use-theme-reveal"
import {
  folderRoute,
  MAIL_SECTION_ROUTES,
  MAIL_SECTIONS,
  mailboxRoute,
} from "@/lib/mail-sections"
import { DEFAULT_FOLDER_ICON, NEW_FOLDER_KEY } from "@/lib/mail-folders"
import { searchTerms } from "@/lib/search-terms"
import { showSetup } from "@/lib/workspace-setup"
import type {
  InboxMailbox,
  KnownContact,
  MailFolderLink,
  ThreadItem,
} from "@/modules/inbox/@types"
import { useRecentThreads } from "@/modules/inbox/hooks/use-recent-threads"
import { showThread } from "@/modules/inbox/hooks/use-shown-thread"
import { CommandLine } from "@/modules/inbox/ui/components/command-line"
import { CommandPerson } from "@/modules/inbox/ui/components/command-person"
import { CommandThread } from "@/modules/inbox/ui/components/command-thread"

type CommandEntry = {
  id: string
  content: React.ReactNode
  onSelect: () => void
}

type CommandSection = {
  id: string
  heading: string
  entries: CommandEntry[]
}

type PlainCommand = {
  id: string
  label: string
  icon: React.ReactNode
  detail?: string
  shortcut?: string
  onSelect: () => void
}

type UseCommandSectionsOptions = {
  query: string
  person: KnownContact | null
  people: KnownContact[]
  threads: ThreadItem[]
  searchString: string
  mailboxes: InboxMailbox[]
  folders: MailFolderLink[]
  onOpenPerson: (person: KnownContact) => void
  onNavigate: (href: string) => void
  onRun: (action: () => void) => void
}

const NEW_MAIL_SHORTCUT = "C"

function startsCommand({ label }: PlainCommand, typed: string) {
  return label.toLowerCase().startsWith(typed)
}

export function useCommandSections({
  query,
  person,
  people,
  threads,
  searchString,
  mailboxes,
  folders,
  onOpenPerson,
  onNavigate,
  onRun,
}: UseCommandSectionsOptions): CommandSection[] {
  const t = useTranslations("inbox.command")
  const tSections = useTranslations("inbox.sections")
  const { resolvedTheme } = useTheme()
  const { toggleTheme } = useThemeReveal()
  const recent = useRecentThreads()
  const typed = query.trim()
  const terms = searchTerms(typed)
  const isDark = resolvedTheme === "dark"

  function matches({ label, detail = "" }: PlainCommand) {
    const text = `${label} ${detail}`.toLowerCase()
    return terms.every((term) => text.includes(term))
  }

  function toEntry(command: PlainCommand): CommandEntry {
    const { id, label, icon, detail, shortcut, onSelect } = command
    return {
      id,
      content: (
        <CommandLine
          icon={icon}
          label={label}
          detail={detail}
          shortcut={shortcut}
          query={typed}
        />
      ),
      onSelect,
    }
  }

  function threadEntry(prefix: string) {
    return (thread: ThreadItem): CommandEntry => ({
      id: `${prefix}:${thread.id}`,
      content: <CommandThread thread={thread} query={typed} />,
      onSelect: () => onRun(() => showThread(thread)),
    })
  }

  const inList: CommandEntry = toEntry({
    id: "action:list",
    label: t("showInInbox"),
    icon: <SearchIcon />,
    onSelect: () =>
      onNavigate(`${MAIL_SECTION_ROUTES.inbox}${searchString}`),
  })

  if (person) {
    const personActions: CommandSection = {
      id: "person",
      heading: t("groups.actions"),
      entries: [
        toEntry({
          id: "person:write",
          label: t("writeTo", { name: person.name }),
          icon: <PenLineIcon />,
          onSelect: () => onRun(() => writeMail([person.address])),
        }),
        inList,
      ],
    }
    const personMail: CommandSection = {
      id: "threads",
      heading: t("groups.from", { name: person.name }),
      entries: threads.map(threadEntry("thread")),
    }
    const shown = typed
      ? [personMail, personActions]
      : [personActions, personMail]
    return shown.filter(({ entries }) => entries.length > 0)
  }

  const actions: PlainCommand[] = [
    ...(mailboxes.length > 0
      ? [
          {
            id: "action:write",
            label: t("newEmail"),
            icon: <PenLineIcon />,
            shortcut: NEW_MAIL_SHORTCUT,
            onSelect: () => onRun(() => writeMail()),
          },
          {
            id: "action:folder",
            label: t("newFolder"),
            icon: <FolderPlusIcon />,
            shortcut: NEW_FOLDER_KEY.toUpperCase(),
            onSelect: () => onRun(() => openFolderDialog({ kind: "create" })),
          },
        ]
      : []),
    {
      id: "action:connect",
      label: t("connectMailbox"),
      icon: <MailPlusIcon />,
      onSelect: () => onRun(() => showSetup("connect")),
    },
    {
      id: "action:workspace",
      label: t("newWorkspace"),
      icon: <PlusIcon />,
      onSelect: () => onRun(() => showSetup("create")),
    },
    {
      id: "action:theme",
      label: isDark ? t("lightTheme") : t("darkTheme"),
      icon: isDark ? <SunIcon /> : <MoonIcon />,
      onSelect: () => onRun(() => void toggleTheme(document.documentElement)),
    },
  ]

  const places: PlainCommand[] = [
    ...MAIL_SECTIONS.map((section) => {
      const Icon = MAIL_SECTION_ICONS[section]
      return {
        id: `section:${section}`,
        label: tSections(`${section}.title`),
        icon: <Icon />,
        onSelect: () => onNavigate(MAIL_SECTION_ROUTES[section]),
      }
    }),
    ...mailboxes.map(({ id, name, address, provider }) => ({
      id: `mailbox:${id}`,
      label: name || address,
      detail: name ? address : undefined,
      icon: <MailProviderIcon provider={provider} />,
      onSelect: () => onNavigate(mailboxRoute(id)),
    })),
    ...folders.map(({ id, name, icon = DEFAULT_FOLDER_ICON }) => {
      const Icon = MAIL_FOLDER_ICONS[icon]
      return {
        id: `folder:${id}`,
        label: name,
        icon: <Icon />,
        onSelect: () => onNavigate(folderRoute(id)),
      }
    }),
  ]

  const foundActions = actions.filter(matches)
  const foundPlaces = places.filter(matches)
  const commands: CommandSection[] = [
    {
      id: "actions",
      heading: t("groups.actions"),
      entries: foundActions.map(toEntry),
    },
    {
      id: "places",
      heading: t("groups.places"),
      entries: foundPlaces.map(toEntry),
    },
  ]
  const mail: CommandSection[] = typed
    ? [
        {
          id: "people",
          heading: t("groups.people"),
          entries: people.map((contact) => ({
            id: `person:${contact.address}`,
            content: <CommandPerson contact={contact} query={typed} />,
            onSelect: () => onOpenPerson(contact),
          })),
        },
        {
          id: "threads",
          heading: t("groups.mail"),
          entries:
            threads.length > 0
              ? [...threads.map(threadEntry("thread")), inList]
              : [],
        },
      ]
    : [
        {
          id: "recent",
          heading: t("groups.recent"),
          entries: recent.map(threadEntry("recent")),
        },
      ]

  const startsWithCommand =
    !!typed &&
    [...foundActions, ...foundPlaces].some((command) =>
      startsCommand(command, typed.toLowerCase())
    )
  const ordered = startsWithCommand
    ? [...commands, ...mail]
    : [...mail, ...commands]
  return ordered.filter(({ entries }) => entries.length > 0)
}
