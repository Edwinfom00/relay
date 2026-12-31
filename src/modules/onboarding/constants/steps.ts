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
} as const

export const ONBOARDING_ERROR_MESSAGES = {
  invalidInput: "errors.invalidInput",
  generic: "errors.generic",
} as const

export const ONBOARDING_VALIDATION_MESSAGES = {
  nameRequired: "validation.nameRequired",
  nameTooLong: "validation.nameTooLong",
  timeZoneInvalid: "validation.timeZoneInvalid",
} as const

export const PROFILE_NAME_MAX_LENGTH = 100
