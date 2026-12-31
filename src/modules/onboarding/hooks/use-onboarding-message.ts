"use client"

import { useTranslations } from "next-intl"
import { MAILBOX_NAME_MAX_LENGTH } from "@/db/mailbox-schema"
import { WORKSPACE_ADDRESS_MIN_LENGTH } from "@/lib/workspace-address"
import type { OnboardingMessageKey } from "@/modules/onboarding/@types"
import {
  ORGANIZATION_NAME_MAX_LENGTH,
  PROFILE_NAME_MAX_LENGTH,
} from "@/modules/onboarding/constants/steps"

export function useOnboardingMessage() {
  const t = useTranslations("onboarding")

  return (key?: string | null) => {
    if (!key) return undefined
    const messageKey = key as OnboardingMessageKey
    return t.has(messageKey)
      ? t(messageKey, {
          nameMax: PROFILE_NAME_MAX_LENGTH,
          organizationNameMax: ORGANIZATION_NAME_MAX_LENGTH,
          mailboxNameMax: MAILBOX_NAME_MAX_LENGTH,
          addressMin: WORKSPACE_ADDRESS_MIN_LENGTH,
        })
      : key
  }
}
