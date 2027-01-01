"use client"

import { BellIcon, BellOffIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"
import type { NotificationAccess } from "@/modules/shell/@types"
import { useNotifications } from "@/modules/shell/hooks/use-notifications"

type NotificationItemProps = {
  access: NotificationAccess
  className?: string
}

export function NotificationItem({ access, className }: NotificationItemProps) {
  const t = useTranslations("shell.notifications")
  const { status, isPending, turnOn, turnOff } = useNotifications(access)
  const isOn = status === "on"
  const Icon = isOn ? BellIcon : BellOffIcon

  return (
    <DropdownMenuCheckboxItem
      checked={isOn}
      closeOnClick={false}
      disabled={isPending}
      className={className}
      onCheckedChange={isOn ? turnOff : turnOn}
    >
      {isPending ? <Spinner /> : <Icon aria-hidden="true" />}
      {t("label")}
    </DropdownMenuCheckboxItem>
  )
}
