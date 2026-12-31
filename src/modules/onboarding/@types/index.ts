import type { MailProvider } from "../../../components/shared/mail-provider-icon"
import type {
  ONBOARDING_ERROR_MESSAGES,
  ONBOARDING_STEPS,
  ONBOARDING_VALIDATION_MESSAGES,
} from "../constants/steps"

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number]

export type OnboardingErrorMessageKey =
  (typeof ONBOARDING_ERROR_MESSAGES)[keyof typeof ONBOARDING_ERROR_MESSAGES]

export type OnboardingValidationMessageKey =
  (typeof ONBOARDING_VALIDATION_MESSAGES)[keyof typeof ONBOARDING_VALIDATION_MESSAGES]

export type OnboardingMessageKey =
  | OnboardingErrorMessageKey
  | OnboardingValidationMessageKey

export type OnboardingFieldErrors = Record<string, string[] | undefined>

export type OnboardingActionResult<TData = undefined> =
  | { ok: true; data: TData }
  | {
      ok: false
      message: OnboardingErrorMessageKey
      fieldErrors?: OnboardingFieldErrors
    }

export type ProviderRecognition =
  | { status: "found"; provider: MailProvider }
  | { status: "no-mail" }
  | { status: "unknown" }

export type DialCity = {
  timeZone: string
  offsetHours: number
}

export type ImportStatus =
  | "waiting"
  | "starting"
  | "copying"
  | "finishing"
  | "completed"
  | "failed"
  | "accessLost"

export type ImportState = {
  status: ImportStatus
  provider: MailProvider
  copiedMessages: number
  totalMessages: number
  isLocked: boolean
}
