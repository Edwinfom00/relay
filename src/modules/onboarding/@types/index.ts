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

export type OnboardingActionResult<TData = undefined> =
  | { ok: true; data: TData }
  | {
      ok: false
      message: OnboardingErrorMessageKey
      fieldErrors?: Record<string, string[] | undefined>
    }

export type DialCity = {
  timeZone: string
  offsetHours: number
}
