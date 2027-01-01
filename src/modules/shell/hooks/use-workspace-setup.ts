"use client"

import { useSearchParams } from "next/navigation"
import {
  MAIL_PROVIDERS,
  type MailProvider,
} from "@/components/shared/mail-provider-icon"
import { ACCESS_ISSUES } from "@/lib/mail-access"
import {
  SETUP_NOTICES,
  SETUP_PARAMS,
  WORKSPACE_SETUPS,
} from "@/lib/workspace-setup"

function findOption<TOption extends string>(
  options: readonly TOption[],
  value: string | null
) {
  return options.find((option) => option === value)
}

export function useWorkspaceSetup() {
  const params = useSearchParams()
  const provider: MailProvider =
    findOption(MAIL_PROVIDERS, params.get(SETUP_PARAMS.provider)) ?? "imap"

  return {
    setup: findOption(WORKSPACE_SETUPS, params.get(SETUP_PARAMS.setup)),
    notice: findOption(SETUP_NOTICES, params.get(SETUP_PARAMS.notice)),
    issue: findOption(ACCESS_ISSUES, params.get(SETUP_PARAMS.issue)),
    provider,
  }
}
