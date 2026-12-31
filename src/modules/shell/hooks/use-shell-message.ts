"use client"

import { useTranslations } from "next-intl"
import { MAILBOX_NAME_MAX_LENGTH } from "@/db/mailbox-schema"
import { INVITATION_CODE_LENGTH } from "@/lib/invitation-code"
import { WORKSPACE_ADDRESS_MIN_LENGTH } from "@/lib/workspace-address"
import type { ShellMessageKey } from "@/modules/shell/@types"
import { WORKSPACE_NAME_MAX_LENGTH } from "@/modules/shell/constants"

export function useShellMessage() {
  const t = useTranslations("shell")

  return (key?: string | null) => {
    if (!key) return undefined
    const messageKey = key as ShellMessageKey
    return t.has(messageKey)
      ? t(messageKey, {
          addressMin: WORKSPACE_ADDRESS_MIN_LENGTH,
          codeLength: INVITATION_CODE_LENGTH,
          mailboxNameMax: MAILBOX_NAME_MAX_LENGTH,
          workspaceNameMax: WORKSPACE_NAME_MAX_LENGTH,
        })
      : key
  }
}
