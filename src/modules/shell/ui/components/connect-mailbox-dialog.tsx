"use client"

import { useTranslations } from "next-intl"
import { ComposerDialog } from "@/components/shared/composer-dialog"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { WorkspaceAvatar } from "@/components/shared/workspace-avatar"
import type { AccessIssue } from "@/lib/mail-access"
import type { ShellWorkspace } from "@/modules/shell/@types"
import { useConnectMailbox } from "@/modules/shell/hooks/use-connect-mailbox"
import { showSetup } from "@/modules/shell/hooks/use-workspace-setup"
import { ConnectMailboxForm, MAILBOX_ADDRESS_ID } from "./connect-mailbox-form"

type ConnectMailboxDialogProps = {
  isOpen: boolean
  workspace: ShellWorkspace
  copiedProviders: MailProvider[]
  issue?: AccessIssue
  issueProvider: MailProvider
}

export function ConnectMailboxDialog({
  isOpen,
  workspace,
  copiedProviders,
  issue,
  issueProvider,
}: ConnectMailboxDialogProps) {
  const t = useTranslations("shell.setup")
  const tIssues = useTranslations("onboarding.permission.issues")
  const providerName = useTranslations("common.mailProviders")
  const mailbox = useConnectMailbox({
    issue,
    onRetry: () => showSetup("connect"),
  })

  return (
    <ComposerDialog
      isOpen={isOpen}
      isPending={mailbox.isPending}
      context={
        <>
          <WorkspaceAvatar
            name={workspace.name}
            logo={workspace.logo}
            className="size-5"
          />
          <span className="truncate">{workspace.name}</span>
        </>
      }
      title={t("connect.title")}
      description={t("connect.summary")}
      closeLabel={t("close")}
      focusId={MAILBOX_ADDRESS_ID}
      onClose={() => showSetup()}
      onClosed={mailbox.reset}
    >
      <ConnectMailboxForm
        {...mailbox}
        copiedProviders={copiedProviders}
        issueMessage={
          issue && tIssues(issue, { provider: providerName(issueProvider) })
        }
      />
    </ComposerDialog>
  )
}
