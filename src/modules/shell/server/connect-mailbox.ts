import "server-only"
import type { MailboxActor } from "@/modules/accounts/server"
import {
  connectWithPassword,
  prepareAuthorization,
  startAddedMailbox,
  suggestMailServer,
} from "@/modules/onboarding/server"
import type { ShellActionResult } from "@/modules/shell/@types"
import {
  SHELL_ERROR_MESSAGES,
  SHELL_VALIDATION_MESSAGES,
} from "@/modules/shell/constants"
import type { ConnectMailboxValues } from "@/modules/shell/validators/connect-mailbox"

type Refusal = Exclude<
  Awaited<ReturnType<typeof connectWithPassword>>["status"],
  "connected"
>

function invalidField(field: string, message: string) {
  return {
    ok: false as const,
    message: SHELL_ERROR_MESSAGES.invalidInput,
    fieldErrors: { [field]: [message] },
  }
}

function describeRefusal(
  provider: ConnectMailboxValues["mailProvider"],
  status: Refusal
): ShellActionResult<string> {
  switch (status) {
    case "unsupported":
      return { ok: false, message: SHELL_ERROR_MESSAGES.connectFailed }
    case "not-ready":
      return { ok: false, message: SHELL_ERROR_MESSAGES.mailProviderNotReady }
    case "too-many-attempts":
      return { ok: false, message: SHELL_ERROR_MESSAGES.tooManyAttempts }
    case "already-connected":
      return invalidField(
        "mailAddress",
        SHELL_VALIDATION_MESSAGES.mailboxAlreadyConnected
      )
    case "rejected":
      return invalidField(
        "password",
        SHELL_VALIDATION_MESSAGES.mailLoginRejected
      )
  }
  if (provider === "yahoo") {
    return { ok: false, message: SHELL_ERROR_MESSAGES.mailServerUnreachable }
  }
  return invalidField(
    "host",
    status === "insecure"
      ? SHELL_VALIDATION_MESSAGES.mailServerInsecure
      : SHELL_VALIDATION_MESSAGES.mailServerUnreachable
  )
}

export async function requestMailboxAccess(
  actor: MailboxActor,
  values: ConnectMailboxValues
): Promise<ShellActionResult<string>> {
  const { mailAddress, mailProvider, name, importsOlderMail } = values
  const url = await prepareAuthorization(
    { address: mailAddress, provider: mailProvider },
    { workspaceId: actor.workspaceId, name, importsOlderMail }
  )
  return url
    ? { ok: true, data: url }
    : { ok: false, message: SHELL_ERROR_MESSAGES.mailProviderNotReady }
}

export async function connectPasswordMailbox(
  actor: MailboxActor,
  values: ConnectMailboxValues
): Promise<ShellActionResult<string>> {
  const { mailAddress, mailProvider, host, port, username, password } = values
  const choice = { address: mailAddress, provider: mailProvider }
  const server = host ? { host, port } : await suggestMailServer(choice)
  const connected = await connectWithPassword(actor, choice, {
    host: server.host,
    port: server.port,
    username: username || mailAddress,
    password,
  })
  if (connected.status !== "connected") {
    return describeRefusal(mailProvider, connected.status)
  }
  return {
    ok: true,
    data: await startAddedMailbox(actor, connected.mailboxId, values),
  }
}
