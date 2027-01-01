"use client"

import { useTranslations } from "next-intl"
import { MailProviderIcon } from "@/components/shared/mail-provider-icon"
import { SidebarGroup } from "@/components/ui/sidebar"
import {
  MAIL_SECTION_ROUTES,
  mailboxRoute,
  type MailSection,
} from "@/lib/mail-sections"
import type { NavFeature, NavItem, Shell } from "@/modules/shell/@types"
import {
  MAIL_FEATURES,
  MANAGE_SECTIONS,
  PRIMARY_SECTIONS,
  RELAY_FEATURES,
  SUPPORT_FEATURES,
} from "@/modules/shell/constants"
import { SECTION_ICONS } from "@/modules/shell/constants/section-icons"
import { UPCOMING_ICONS } from "@/modules/shell/constants/upcoming-icons"
import { FolderGroup } from "./folder-group"
import { NavGroup } from "./nav-group"
import { NavList } from "./nav-list"
import { SearchButton } from "./search-button"

type ShellNavProps = Pick<Shell, "mailboxes" | "folders" | "counts">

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

export function ShellNav({ mailboxes, folders, counts }: ShellNavProps) {
  const t = useTranslations("shell")
  const tSections = useTranslations("inbox.sections")
  const featureItem = useFeatureItem()

  function sectionItem(section: MailSection): NavItem {
    const { icon: Icon, motion } = SECTION_ICONS[section]
    return {
      id: section,
      label: tSections(`${section}.title`),
      icon: <Icon />,
      iconMotion: motion,
      href: MAIL_SECTION_ROUTES[section],
      count: counts[section],
    }
  }

  return (
    <nav aria-label={t("label")} className="flex flex-col gap-2 pb-2">
      <SidebarGroup className="px-3 py-0">
        <SearchButton />
      </SidebarGroup>
      <NavGroup label={t("groups.mail")}>
        <NavList
          firstOrder={1}
          items={[
            ...PRIMARY_SECTIONS.map(sectionItem),
            ...MAIL_FEATURES.map(featureItem),
          ]}
        />
      </NavGroup>
      {mailboxes.length > 1 && (
        <NavGroup label={t("groups.mailboxes")}>
          <NavList
            firstOrder={7}
            items={mailboxes.map(({ id, name, address, provider }) => ({
              id,
              label: name || address,
              icon: <MailProviderIcon provider={provider} />,
              href: mailboxRoute(id),
            }))}
          />
        </NavGroup>
      )}
      <NavGroup label={t("groups.relay")} tag={t("upcoming.soon")}>
        <NavList
          firstOrder={7}
          hidesSoon
          items={RELAY_FEATURES.map(featureItem)}
        />
      </NavGroup>
      {folders.length > 0 && <FolderGroup folders={folders} firstOrder={13} />}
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
