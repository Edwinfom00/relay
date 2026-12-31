export const SOCIAL_PROVIDERS = ["google", "github"] as const

export const AUTH_ROUTES = {
  signIn: "/sign-in",
  signUp: "/sign-up",
  afterSignIn: "/continue",
  onboarding: "/onboarding",
} as const

export const AUTH_API_PATHS = {
  signInEmail: "/sign-in/email",
  signUpEmail: "/sign-up/email",
} as const

export const AUTH_ERROR_PARAM = "error"

export const AUTH_ACCOUNT_NOT_LINKED = "account_not_linked"

export const PASSWORD_MIN_LENGTH = 8

export const PASSWORD_MAX_LENGTH = 128

export const RESET_PASSWORD_EXPIRES_IN_SECONDS = 60 * 60

export const NAME_MAX_LENGTH = 100

export const EMAIL_MAX_LENGTH = 254

export const AUTH_MESSAGE_VALUES = {
  passwordMin: PASSWORD_MIN_LENGTH,
  passwordMax: PASSWORD_MAX_LENGTH,
  nameMax: NAME_MAX_LENGTH,
} as const

export const AUTH_ERROR_MESSAGES = {
  providerInvalid: "errors.providerInvalid",
  socialSignInFailed: "errors.socialSignInFailed",
  socialCallbackFailed: "errors.socialCallbackFailed",
  accountNotLinked: "errors.accountNotLinked",
  signOutFailed: "errors.signOutFailed",
  invalidInput: "errors.invalidInput",
  invalidCredentials: "errors.invalidCredentials",
  emailTaken: "errors.emailTaken",
  rateLimited: "errors.rateLimited",
  generic: "errors.generic",
} as const

export const AUTH_VALIDATION_MESSAGES = {
  nameRequired: "validation.nameRequired",
  nameTooLong: "validation.nameTooLong",
  emailInvalid: "validation.emailInvalid",
  passwordRequired: "validation.passwordRequired",
  passwordTooShort: "validation.passwordTooShort",
  passwordTooLong: "validation.passwordTooLong",
} as const
