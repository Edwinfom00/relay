export const SOCIAL_PROVIDERS = ["google", "github"] as const

export const AUTH_ROUTES = {
  signIn: "/sign-in",
  afterSignIn: "/",
} as const

export const AUTH_ERROR_MESSAGES = {
  providerInvalid: "errors.providerInvalid",
  socialSignInFailed: "errors.socialSignInFailed",
  signOutFailed: "errors.signOutFailed",
} as const
