"use client"

import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import { SidebarGroup } from "@/components/ui/sidebar"
import {
  folderRoute,
  readMailRoute,
  sectionRoute,
  type MailSection,
} from "@/lib/mail-sections"
import type { NavFeature, NavItem, Shell } from "@/modules/shell/@types"
import {
  MANAGE_SECTIONS,
  PRIMARY_SECTIONS,
  RELAY_FEATURES,
  RELAY_SECTIONS,
  SUPPORT_FEATURES,
} from "@/modules/shell/constants"
import { SECTION_ICONS } from "@/modules/shell/constants/section-icons"
import { UPCOMING_ICONS } from "@/modules/shell/constants/upcoming-icons"
import { FolderGroup } from "./folder-group"
import { MailboxSwitcher } from "./mailbox-switcher"
import { NavGroup } from "./nav-group"
import { NavList } from "./nav-list"
import { SearchButton } from "./search-button"

type ShellNavProps = Pick<Shell, "mailboxes" | "folders" | "mailboxCounts">

function useFeatureItem() {
  const t = useTranslations("shell.upcoming.features")

  return (feature: NavFeature): NavItem => {
    const { icon: Icon, motion } = UPCOMING_ICONS[feature]
    return {
      id: feature,
      label: t(`${feature}.label`),
      icon: <Icon />,
      iconMotion: motion,
      feature,
    }
  }
}

export function ShellNav({
  mailboxes,
  folders,
  mailboxCounts,
}: ShellNavProps) {
  const t = useTranslations("shell")
  const tSections = useTranslations("inbox.sections")
  const featureItem = useFeatureItem()
  const pathname = usePathname()
  const route = readMailRoute(pathname)
  const openFolder = folders.find(({ id }) => folderRoute(id) === pathname)
  const shownMailboxId = route.mailboxId ?? openFolder?.mailboxId
  const selected =
    mailboxes.length > 1
      ? mailboxes.find(({ id }) => id === shownMailboxId)
      : undefined
  const counted = selected ? [selected] : mailboxes
  const listedFolders = selected
    ? folders.filter(
        ({ mailboxId }) => !mailboxId || mailboxId === selected.id
      )
    : folders

  function countOf(section: MailSection | "unsent") {
    return counted.reduce(
      (total, { id }) => total + (mailboxCounts[id]?.[section] ?? 0),
      0
    )
  }

  const unsent = countOf("unsent")

  function sectionItem(section: MailSection): NavItem {
    const { icon: Icon, motion } = SECTION_ICONS[section]
    return {
      id: section,
      label: tSections(`${section}.title`),
      icon: <Icon />,
      iconMotion: motion,
      href: sectionRoute(section, selected?.id),
      count: countOf(section),
      problem:
        section === "scheduled" && unsent > 0
          ? t("unsent", { count: unsent })
          : undefined,
    }
  }

  return (
    <nav aria-label={t("label")} className="flex flex-col gap-2 pb-2">
      <SidebarGroup className="px-3 py-0">
        <SearchButton />
      </SidebarGroup>
      {mailboxes.length > 1 && (
        <SidebarGroup className="px-3 py-1">
          <MailboxSwitcher
            mailboxes={mailboxes}
            mailboxCounts={mailboxCounts}
            selected={selected}
            section={route.section ?? "inbox"}
          />
        </SidebarGroup>
      )}
      <NavGroup label={t("groups.mail")}>
        <NavList
          firstOrder={1}
          items={PRIMARY_SECTIONS.map(sectionItem)}
        />
      </NavGroup>
      <NavGroup label={t("groups.relay")}>
        <NavList
          firstOrder={7}
          items={[
            ...RELAY_SECTIONS.map(sectionItem),
            ...RELAY_FEATURES.map(featureItem),
          ]}
        />
      </NavGroup>
      {mailboxes.length > 0 && (
        <FolderGroup folders={listedFolders} firstOrder={13} />
      )}
      <NavGroup label={t("groups.manage")}>
        <NavList firstOrder={13} items={MANAGE_SECTIONS.map(sectionItem)} />
      </NavGroup>
    </nav>
  )
}

export function SupportNav() {
  const featureItem = useFeatureItem()
  return (
    <NavList firstOrder={16} items={SUPPORT_FEATURES.map(featureItem)} />
  )
}
