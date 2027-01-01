"use client"

import { useTransition } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useLocale, useTranslations } from "next-intl"
import { toast } from "sonner"
import {
  isPushSupported,
  subscribeToPush,
  unsubscribeFromPush,
} from "@/lib/push-subscription"
import type {
  NotificationAccess,
  NotificationStatus,
} from "@/modules/shell/@types"
import {
  NOTIFICATION_CHOICE_KEY,
  NOTIFICATION_RENEWAL_MS,
  NOTIFICATION_TOAST_ID,
} from "@/modules/shell/constants"
import {
  removeNotificationsAction,
  saveNotificationsAction,
} from "@/modules/shell/server/actions"

type NotificationChoice = "on" | "off"

function readChoice(userId: string) {
  try {
    return window.localStorage.getItem(`${NOTIFICATION_CHOICE_KEY}:${userId}`)
  } catch {
    return null
  }
}

function rememberChoice(userId: string, choice: NotificationChoice) {
  try {
    window.localStorage.setItem(`${NOTIFICATION_CHOICE_KEY}:${userId}`, choice)
  } catch {
    return
  }
}

async function connectDevice(publicKey: string) {
  const saved = await saveNotificationsAction(await subscribeToPush(publicKey))
  if (!saved.ok) throw new Error(saved.message)
}

async function readStatus({
  userId,
  publicKey,
}: NotificationAccess): Promise<NotificationStatus> {
  if (!isPushSupported()) return "unsupported"
  if (Notification.permission === "denied") return "blocked"
  const choice = readChoice(userId)
  if (choice === "off") return "off"
  if (choice !== "on" || Notification.permission !== "granted") {
    return "undecided"
  }
  await connectDevice(publicKey)
  return "on"
}

export function useNotifications(access: NotificationAccess) {
  const { userId, publicKey } = access
  const t = useTranslations("shell.notifications")
  const locale = useLocale()
  const queryClient = useQueryClient()
  const [isPending, startTransition] = useTransition()
  const queryKey = ["shell", "notifications", userId, publicKey, locale]
  const { data: status } = useQuery({
    queryKey,
    queryFn: () => readStatus(access),
    staleTime: NOTIFICATION_RENEWAL_MS,
  })

  function changeStatus(next: NotificationStatus) {
    queryClient.setQueryData<NotificationStatus>(queryKey, next)
  }

  function explain(problem: "blocked" | "unsupported") {
    toast.info(t(`${problem}.title`), {
      id: NOTIFICATION_TOAST_ID,
      description: t(`${problem}.description`),
    })
  }

  function turnOn() {
    if (isPending) return
    if (!isPushSupported()) return explain("unsupported")
    startTransition(async () => {
      try {
        const permission = await Notification.requestPermission()
        if (permission === "denied") {
          changeStatus("blocked")
          explain("blocked")
        }
        if (permission !== "granted") return

        await connectDevice(publicKey)
        rememberChoice(userId, "on")
        changeStatus("on")
        toast.success(t("turnedOn.title"), {
          id: NOTIFICATION_TOAST_ID,
          description: t("turnedOn.description"),
        })
      } catch {
        toast.error(t("failed.title"), {
          id: NOTIFICATION_TOAST_ID,
          description: t("failed.description"),
        })
      }
    })
  }

  function decline() {
    rememberChoice(userId, "off")
    changeStatus("off")
  }

  function turnOff() {
    if (isPending) return
    startTransition(async () => {
      decline()
      await Promise.allSettled([
        unsubscribeFromPush(),
        removeNotificationsAction(),
      ])
      toast.info(t("turnedOff"), { id: NOTIFICATION_TOAST_ID })
    })
  }

  return { status, isPending, turnOn, turnOff, decline }
}
