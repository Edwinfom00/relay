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
  provider: "/onboarding/provider",
  permission: "/onboarding/permission",
  import: "/onboarding/import",
  synchronization: "/onboarding/synchronization",
} as const

export const INBOX_ROUTE = "/inbox"

export const STEP_ROUTES: Record<OnboardingStep, string> = {
  profile: ONBOARDING_ROUTES.profile,
  workspace: ONBOARDING_ROUTES.workspace,
  provider: ONBOARDING_ROUTES.provider,
  permission: ONBOARDING_ROUTES.permission,
  import: ONBOARDING_ROUTES.import,
  synchronization: ONBOARDING_ROUTES.synchronization,
}

export const ONBOARDING_ERROR_MESSAGES = {
  invalidInput: "errors.invalidInput",
  generic: "errors.generic",
  mailProviderNotReady: "errors.mailProviderNotReady",
  mailboxAlreadyConnected: "errors.mailboxAlreadyConnected",
  mailServerUnreachable: "errors.mailServerUnreachable",
  tooManyAttempts: "errors.tooManyAttempts",
  importNotRestarted: "errors.importNotRestarted",
  inboxNotReady: "errors.inboxNotReady",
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
  mailAddressInvalid: "validation.mailAddressInvalid",
  mailProviderRequired: "validation.mailProviderRequired",
  mailServerInvalid: "validation.mailServerInvalid",
  mailServerUnreachable: "validation.mailServerUnreachable",
  mailServerInsecure: "validation.mailServerInsecure",
  mailUsernameRequired: "validation.mailUsernameRequired",
  mailPasswordRequired: "validation.mailPasswordRequired",
  mailLoginRejected: "validation.mailLoginRejected",
  mailboxNameRequired: "validation.mailboxNameRequired",
  mailboxNameTooLong: "validation.mailboxNameTooLong",
  invitationCodeIncomplete: "validation.invitationCodeIncomplete",
  invitationCodeInvalid: "validation.invitationCodeInvalid",
  invitationCodeLocked: "validation.invitationCodeLocked",
} as const

export const PROFILE_NAME_MAX_LENGTH = 100

export const ORGANIZATION_NAME_MAX_LENGTH = 60
