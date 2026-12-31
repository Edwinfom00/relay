import "server-only"
import { errorCode } from "@/lib/error-code"
import {
  canSealSecrets,
  connectMailbox,
  takeConnectionAttempt,
  type MailboxActor,
} from "@/modules/accounts/server"
import type {
  OnboardingActionResult,
  OnboardingFieldErrors,
} from "@/modules/onboarding/@types"
import {
  ACCESS_METHODS,
  DEFAULT_IMAP_PORT,
  YAHOO_IMAP_HOST,
} from "@/modules/onboarding/constants/mail-access"
import {
  ONBOARDING_ERROR_MESSAGES,
  ONBOARDING_VALIDATION_MESSAGES,
} from "@/modules/onboarding/constants/steps"
import type { ConnectMailServerValues } from "@/modules/onboarding/validators/connect-mail-server"
import { verifyImapLogin } from "@/server/providers/imap"
import { linkMailbox } from "./mailbox-link"
import type { MailChoice } from "./require-mail-choice"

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

function invalidFields(
  fieldErrors: OnboardingFieldErrors
): OnboardingActionResult {
  return {
    ok: false,
    message: ONBOARDING_ERROR_MESSAGES.invalidInput,
    fieldErrors,
  }
}

function describeFailure(
  choice: MailChoice,
  status: "rejected" | "unreachable" | "insecure"
): OnboardingActionResult {
  if (status === "rejected") {
    return invalidFields({
      password: [ONBOARDING_VALIDATION_MESSAGES.mailLoginRejected],
    })
  }
  if (choice.provider === "yahoo") {
    return {
      ok: false,
      message: ONBOARDING_ERROR_MESSAGES.mailServerUnreachable,
    }
  }
  return invalidFields({
    host: [
      status === "insecure"
        ? ONBOARDING_VALIDATION_MESSAGES.mailServerInsecure
        : ONBOARDING_VALIDATION_MESSAGES.mailServerUnreachable,
    ],
  })
}

export async function connectMailServer(
  actor: MailboxActor,
  choice: MailChoice,
  values: ConnectMailServerValues
): Promise<OnboardingActionResult> {
  if (ACCESS_METHODS[choice.provider] !== "password") {
    return { ok: false, message: ONBOARDING_ERROR_MESSAGES.generic }
  }

  if (!canSealSecrets()) {
    return {
      ok: false,
      message: ONBOARDING_ERROR_MESSAGES.mailProviderNotReady,
    }
  }

  try {
    if (!(await takeConnectionAttempt(actor.userId))) {
      return { ok: false, message: ONBOARDING_ERROR_MESSAGES.tooManyAttempts }
    }

    const login = resolveLogin(choice, values)
    const verified = await verifyImapLogin(login)
    if (verified.status !== "accepted") {
      return describeFailure(choice, verified.status)
    }

    const connected = await connectMailbox(actor, {
      ...choice,
      secret: { kind: "password", ...login },
      scopes: [],
    })
    if (connected.status === "already-connected") {
      return {
        ok: false,
        message: ONBOARDING_ERROR_MESSAGES.mailboxAlreadyConnected,
      }
    }
    await linkMailbox(actor.userId, connected.mailboxId)
    return { ok: true, data: undefined }
  } catch (error) {
    console.error(
      "[onboarding] Mail server could not be connected",
      errorCode(error)
    )
    return { ok: false, message: ONBOARDING_ERROR_MESSAGES.generic }
  }
}
