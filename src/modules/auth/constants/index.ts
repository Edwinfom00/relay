export const SOCIAL_PROVIDERS = ["google", "github"] as const

export const AUTH_ROUTES = {
  signIn: "/sign-in",
  signUp: "/sign-up",
  verifyEmail: "/verify-email",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  afterSignIn: "/continue",
  onboarding: "/onboarding",
  inbox: "/inbox",
} as const

export const AUTH_API_PATHS = {
  signInEmail: "/sign-in/email",
  signUpEmail: "/sign-up/email",
  sendVerificationCode: "/email-otp/send-verification-otp",
  verifyEmail: "/email-otp/verify-email",
  requestPasswordReset: "/request-password-reset",
  resetPassword: "/reset-password",
} as const

export const UNUSED_CODE_PATHS = [
  "/sign-in/email-otp",
  "/email-otp/check-verification-otp",
  "/email-otp/request-password-reset",
  "/email-otp/reset-password",
  "/forget-password/email-otp",
]

export const ACCEPT_INVITATION_PATH = "/organization/accept-invitation"

export const EMAIL_VERIFICATION_PURPOSE = "email-verification"

export const AUTH_ERROR_PARAM = "error"

export const RESET_TOKEN_PARAM = "token"

export const AUTH_ACCOUNT_NOT_LINKED = "account_not_linked"

export const PASSWORD_MIN_LENGTH = 8

export const PASSWORD_MAX_LENGTH = 128

export const RESET_PASSWORD_EXPIRES_IN_SECONDS = 60 * 60

export const RESET_TOKEN_MAX_LENGTH = 256

export const VERIFICATION_CODE_LENGTH = 6

export const VERIFICATION_CODE_EXPIRES_IN_SECONDS = 60 * 10

export const RESEND_COOLDOWN_SECONDS = 30

export const VERIFIED_PAUSE_MS = 2200

export const NAME_MAX_LENGTH = 100

export const EMAIL_MAX_LENGTH = 254

export const AUTH_MESSAGE_VALUES = {
  passwordMin: PASSWORD_MIN_LENGTH,
  passwordMax: PASSWORD_MAX_LENGTH,
  nameMax: NAME_MAX_LENGTH,
  codeLength: VERIFICATION_CODE_LENGTH,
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
  codeInvalid: "errors.codeInvalid",
  codeExpired: "errors.codeExpired",
  codeAttemptsExceeded: "errors.codeAttemptsExceeded",
  resetLinkInvalid: "errors.resetLinkInvalid",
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
  passwordMismatch: "validation.passwordMismatch",
  codeIncomplete: "validation.codeIncomplete",
} as const
