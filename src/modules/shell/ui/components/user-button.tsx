"use client"

import {
  ChevronsUpDownIcon,
  LanguagesIcon,
  LogOutIcon,
  MoonIcon,
  SunIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { FlagIcon } from "@/components/shared/flag-icon"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"
import { useChangeLocale } from "@/hooks/use-change-locale"
import { useThemeReveal } from "@/hooks/use-theme-reveal"
import { LOCALES } from "@/lib/i18n/config"
import type { NotificationAccess, ShellUser } from "@/modules/shell/@types"
import {
  useSignOut,
  type SignOutAction,
} from "@/modules/shell/hooks/use-sign-out"
import { NotificationItem } from "./notification-item"
import { UserAvatar } from "./user-avatar"

type UserButtonProps = {
  user: ShellUser
  notificationAccess?: NotificationAccess
  signOutAction: SignOutAction
}

const ITEM_CLASS_NAME = "app-item gap-2.5 px-2 py-2"

export function UserButton({
  user,
  notificationAccess,
  signOutAction,
}: UserButtonProps) {
  const t = useTranslations("shell.user")
  const tLocale = useTranslations("common.locale")
  const { toggleTheme } = useThemeReveal()
  const { selectedLocale, changeLocale } = useChangeLocale()
  const { signOut, isPending } = useSignOut(signOutAction)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("open", { name: user.name })}
        className="group/user flex h-12 w-full min-w-0 items-center gap-2.5 rounded-md px-2 text-left outline-none transition-colors group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0 hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-sidebar-accent"
      >
        <span className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] group-hover/user:-rotate-6 group-data-popup-open/user:-rotate-6 motion-reduce:transition-none">
          <UserAvatar user={user} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden">
          <span className="app-item truncate">{user.name}</span>
          <span className="app-meta truncate text-muted-foreground">
            {user.email}
          </span>
        </span>
        <ChevronsUpDownIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        sideOffset={8}
        className="min-w-60 rounded-md p-1.5"
      >
        <div className="flex items-center gap-2.5 px-2 py-2">
          <UserAvatar user={user} size="lg" />
          <span className="flex min-w-0 flex-col">
            <span className="app-heading truncate">{user.name}</span>
            <span className="app-meta truncate text-muted-foreground">
              {user.email}
            </span>
          </span>
        </div>
        <DropdownMenuSeparator className="my-1.5" />
        <DropdownMenuItem
          closeOnClick={false}
          className={ITEM_CLASS_NAME}
          onClick={(event) => toggleTheme(event.currentTarget)}
        >
          <MoonIcon aria-hidden="true" className="dark:hidden" />
          <SunIcon aria-hidden="true" className="hidden dark:block" />
          <span className="dark:hidden">{t("darkTheme")}</span>
          <span className="hidden dark:inline">{t("lightTheme")}</span>
        </DropdownMenuItem>
        {notificationAccess && (
          <NotificationItem
            access={notificationAccess}
            className={ITEM_CLASS_NAME}
          />
        )}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={ITEM_CLASS_NAME}>
            <LanguagesIcon aria-hidden="true" />
            {tLocale("label")}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-40 rounded-md p-1.5">
            <DropdownMenuRadioGroup
              value={selectedLocale}
              onValueChange={changeLocale}
            >
              {LOCALES.map((locale) => (
                <DropdownMenuRadioItem
                  key={locale}
                  value={locale}
                  lang={locale}
                  className={ITEM_CLASS_NAME}
                >
                  <FlagIcon locale={locale} />
                  {tLocale(locale)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator className="my-1.5" />
        <DropdownMenuItem
          closeOnClick={false}
          disabled={isPending}
          className={ITEM_CLASS_NAME}
          onClick={signOut}
        >
          {isPending ? <Spinner /> : <LogOutIcon aria-hidden="true" />}
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
