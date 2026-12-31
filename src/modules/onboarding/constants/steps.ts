import type { OnboardingStep } from "../@types"

export const ONBOARDING_STEPS = [
  "profile",
  "workspace",
  "provider",
  "permission",
  "import",
  "synchronization",
] as const

export const ONBOARDING_ROUTES = {
  index: "/onboarding",
  profile: "/onboarding/profile",
  workspace: "/onboarding/workspace",
} as const

export const STEP_ROUTES: Partial<Record<OnboardingStep, string>> = {
  profile: ONBOARDING_ROUTES.profile,
  workspace: ONBOARDING_ROUTES.workspace,
}

export const ONBOARDING_ERROR_MESSAGES = {
  invalidInput: "errors.invalidInput",
  generic: "errors.generic",
} as const

export const ONBOARDING_VALIDATION_MESSAGES = {
  nameRequired: "validation.nameRequired",
  nameTooLong: "validation.nameTooLong",
  timeZoneInvalid: "validation.timeZoneInvalid",
  organizationNameRequired: "validation.organizationNameRequired",
  organizationNameTooLong: "validation.organizationNameTooLong",
  addressInvalid: "validation.addressInvalid",
  addressTaken: "validation.addressTaken",
  logoInvalid: "validation.logoInvalid",
  invitationCodeIncomplete: "validation.invitationCodeIncomplete",
  invitationCodeInvalid: "validation.invitationCodeInvalid",
  invitationCodeLocked: "validation.invitationCodeLocked",
} as const

export const PROFILE_NAME_MAX_LENGTH = 100

export const ORGANIZATION_NAME_MAX_LENGTH = 60
