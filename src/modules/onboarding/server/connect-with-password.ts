import "server-only"
import {
  ACCESS_METHODS,
  DEFAULT_IMAP_PORT,
  YAHOO_IMAP_HOST,
} from "@/lib/mail-access"
import {
  canSealSecrets,
  connectMailbox,
  takeConnectionAttempt,
  type MailboxActor,
} from "@/modules/accounts/server"
import type { ConnectMailServerValues } from "@/modules/onboarding/validators/connect-mail-server"
import { verifyImapLogin } from "@/server/providers/imap"
import type { MailChoice } from "./require-mail-choice"

type PasswordConnection =
  | { status: "connected"; mailboxId: string }
  | {
      status:
        | "unsupported"
        | "not-ready"
        | "too-many-attempts"
        | "rejected"
        | "unreachable"
        | "insecure"
        | "already-connected"
    }

function resolveLogin(choice: MailChoice, values: ConnectMailServerValues) {
  if (choice.provider !== "yahoo") {
    return { ...values, port: Number(values.port) }
  }
  return {
    host: YAHOO_IMAP_HOST,
    port: Number(DEFAULT_IMAP_PORT),
    username: choice.address,
    password: values.password.replace(/\s/g, ""),
  }
}

export async function connectWithPassword(
  actor: MailboxActor,
  choice: MailChoice,
  values: ConnectMailServerValues
): Promise<PasswordConnection> {
  if (ACCESS_METHODS[choice.provider] !== "password") {
    return { status: "unsupported" }
  }
  if (!canSealSecrets()) return { status: "not-ready" }
  if (!(await takeConnectionAttempt(actor.userId))) {
    return { status: "too-many-attempts" }
  }

  const login = resolveLogin(choice, values)
  const verified = await verifyImapLogin(login)
  if (verified.status !== "accepted") return { status: verified.status }

  return connectMailbox(actor, {
    ...choice,
    secret: { kind: "password", ...login },
    scopes: [],
  })
}
