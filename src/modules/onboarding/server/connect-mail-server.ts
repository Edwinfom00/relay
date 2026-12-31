import "server-only"
import { errorCode } from "@/lib/error-code"
import type { MailboxActor } from "@/modules/accounts/server"
import type {
  OnboardingActionResult,
  OnboardingFieldErrors,
} from "@/modules/onboarding/@types"
import {
  ONBOARDING_ERROR_MESSAGES,
  ONBOARDING_VALIDATION_MESSAGES,
} from "@/modules/onboarding/constants/steps"
import type { ConnectMailServerValues } from "@/modules/onboarding/validators/connect-mail-server"
import { connectWithPassword } from "./connect-with-password"
import { linkMailbox } from "./mailbox-link"
import type { MailChoice } from "./require-mail-choice"

type Refusal = Exclude<
  Awaited<ReturnType<typeof connectWithPassword>>["status"],
  "connected"
>

function invalidFields(
  fieldErrors: OnboardingFieldErrors
): OnboardingActionResult {
  return {
    ok: false,
    message: ONBOARDING_ERROR_MESSAGES.invalidInput,
    fieldErrors,
  }
}

function describeRefusal(
  choice: MailChoice,
  status: Refusal
): OnboardingActionResult {
  switch (status) {
    case "unsupported":
      return { ok: false, message: ONBOARDING_ERROR_MESSAGES.generic }
    case "not-ready":
      return {
        ok: false,
        message: ONBOARDING_ERROR_MESSAGES.mailProviderNotReady,
      }
    case "too-many-attempts":
      return { ok: false, message: ONBOARDING_ERROR_MESSAGES.tooManyAttempts }
    case "already-connected":
      return {
        ok: false,
        message: ONBOARDING_ERROR_MESSAGES.mailboxAlreadyConnected,
      }
    case "rejected":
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
  try {
    const connected = await connectWithPassword(actor, choice, values)
    if (connected.status !== "connected") {
      return describeRefusal(choice, connected.status)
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
