"use client"

import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import {
  CODE_LETTER_SLOT,
  CODE_LETTER_SLOT_POSITIONS,
} from "@/modules/auth/constants/scenes"
import { useAuthScene } from "@/modules/auth/hooks/use-auth-scene"
import { CodeLetterDigit } from "@/modules/auth/ui/components/code-letter-digit"
import { RelayEnvelope } from "@/modules/auth/ui/components/relay-envelope"

const SLOT_MIDDLE = CODE_LETTER_SLOT.y + CODE_LETTER_SLOT.size / 2

export function CodeLetterScene() {
  const t = useTranslations("auth.verifyEmailShowcase")
  const { address, code, isComplete } = useAuthScene()

  return (
    <RelayEnvelope
      address={address}
      addressPlaceholder={t("addressPlaceholder")}
      isSealed={isComplete}
      seal={
        <path
          d="M265 359L276 370L296 347"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="fill-none stroke-mascot-ink"
        />
      }
    >
      <g
        className={cn(
          "transition-[translate] duration-600 ease-[cubic-bezier(0.5,0,0.3,1)] motion-reduce:transition-none",
          isComplete ? "translate-y-[204px]" : "translate-y-0"
        )}
      >
        <g className={cn(!isComplete && "motion-safe:animate-envelope-float")}>
          <rect
            x="64"
            y="20"
            width="432"
            height="280"
            rx="8"
            className="fill-mascot-paper"
          />
          <text
            x="280"
            y="70"
            textAnchor="middle"
            className="fill-mascot-ink font-heading text-[30px] tracking-[-0.04em]"
          >
            {t("letterTitle")}
          </text>
          {CODE_LETTER_SLOT_POSITIONS.map((x, index) => (
            <CodeLetterDigit
              key={x}
              x={x}
              digit={code[index]}
              isNext={index === code.length}
            />
          ))}
          <path
            d={`M273 ${SLOT_MIDDLE}H287`}
            strokeWidth="4"
            strokeLinecap="round"
            className="stroke-mascot-ink/40"
          />
          <path
            d="M150 190H410M190 214H370M230 238H330"
            strokeWidth="6"
            strokeLinecap="round"
            className="stroke-mascot-ink/12"
          />
        </g>
      </g>
    </RelayEnvelope>
  )
}
