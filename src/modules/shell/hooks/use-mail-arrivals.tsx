"use client"

import { useEffect } from "react"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  MAIL_ARRIVAL_MESSAGE,
  openedMailUrl,
  type MailArrival,
} from "@/lib/mail-arrival"
import type { ShellWorkspace } from "@/modules/shell/@types"
import { ARRIVAL_CARD_MS } from "@/modules/shell/constants"
import { MailArrivalCard } from "@/modules/shell/ui/components/mail-arrival-card"

type ArrivalMessage = { kind?: string; arrival: MailArrival } | null

export function useMailArrivals(
  workspaces: ShellWorkspace[],
  activeWorkspaceId: string
) {
  const t = useTranslations("shell.notifications.arrival")
  const router = useRouter()

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return

    function openArrival({ id, workspaceId, url }: MailArrival) {
      toast.dismiss(id)
      if (workspaceId === activeWorkspaceId) router.push(openedMailUrl(id))
      else window.location.assign(url)
    }

    function showArrival(event: MessageEvent<ArrivalMessage>) {
      if (event.data?.kind !== MAIL_ARRIVAL_MESSAGE) return
      const { arrival } = event.data
      toast.custom(
        () => (
          <MailArrivalCard
            arrival={arrival}
            workspace={workspaces.find(({ id }) => id === arrival.workspaceId)}
            labels={{ now: t("now"), close: t("close") }}
            onOpen={() => openArrival(arrival)}
            onClose={() => toast.dismiss(arrival.id)}
          />
        ),
        { id: arrival.id, duration: ARRIVAL_CARD_MS }
      )
      event.ports[0]?.postMessage(true)
    }

    const worker = navigator.serviceWorker
    worker.addEventListener("message", showArrival)
    worker.startMessages()
    return () => worker.removeEventListener("message", showArrival)
  }, [workspaces, activeWorkspaceId, router, t])
}
