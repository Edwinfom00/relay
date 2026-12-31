"use client"

import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import { useAuthScene } from "@/modules/auth/hooks/use-auth-scene"
import { RelayEnvelope } from "@/modules/auth/ui/components/relay-envelope"

const KEY_PATH =
  "M268 136.6A52 52 0 1 1 292 136.6V190H310V206H292V218H304V234H292V246L280 260L268 246ZM280 58A28 28 0 1 0 280 114A28 28 0 1 0 280 58Z"

const KEYHOLE_PATH =
  "M280 343A9 9 0 0 1 284.5 359.8L288 374H272L275.5 359.8A9 9 0 0 1 280 343Z"

export function KeyEnvelopeScene() {
  const t = useTranslations("auth.forgotPasswordShowcase")
  const { address, isComplete } = useAuthScene()

  return (
    <RelayEnvelope
      address={address}
      addressPlaceholder={t("addressPlaceholder")}
      isSealed={isComplete}
      seal={<path d={KEYHOLE_PATH} className="fill-mascot-ink" />}
    >
      <g
        className={cn(
          "transition-[translate] duration-600 ease-[cubic-bezier(0.5,0,0.3,1)] motion-reduce:transition-none",
          isComplete ? "translate-y-[186px]" : "translate-y-0"
        )}
      >
        <path
          d={KEY_PATH}
          className={cn(
            "fill-mascot-paper",
            !isComplete && "motion-safe:animate-envelope-float"
          )}
        />
      </g>
    </RelayEnvelope>
  )
}
