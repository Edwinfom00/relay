import type {
  AUTH_ERROR_MESSAGES,
  AUTH_VALIDATION_MESSAGES,
  SOCIAL_PROVIDERS,
} from "@/modules/auth/constants"
import type {
  AGENT_PHASES,
  AGENT_STEPS,
} from "@/modules/auth/constants/agent-run"

export type AgentStep = (typeof AGENT_STEPS)[number]

export type AgentPhase = (typeof AGENT_PHASES)[number]["id"]

export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number]

export type AuthErrorMessageKey =
  (typeof AUTH_ERROR_MESSAGES)[keyof typeof AUTH_ERROR_MESSAGES]

export type AuthValidationMessageKey =
  (typeof AUTH_VALIDATION_MESSAGES)[keyof typeof AUTH_VALIDATION_MESSAGES]

export type AuthMessageKey = AuthErrorMessageKey | AuthValidationMessageKey

export type AuthScene = {
  address: string
  code: string
  notchCount: number
  isComplete: boolean
}

export type AuthActionResult<TData = undefined> =
  | { ok: true; data: TData }
  | {
      ok: false
      message: AuthErrorMessageKey
      fieldErrors?: Record<string, string[] | undefined>
    }
