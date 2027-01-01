import "server-only"
import { z } from "zod"
import { CodedError } from "@/lib/error-code"
import { fetchWithToken } from "./request"
import type { OAuthAdapter } from "./types"

const AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth"

const PROFILE_URL = "https://gmail.googleapis.com/gmail/v1/users/me/profile"

const MODIFY_SCOPE = "https://www.googleapis.com/auth/gmail.modify"

const NO_MAILBOX_REASON = "failedPrecondition"

const profileSchema = z.object({ emailAddress: z.email() })

const profileErrorSchema = z.object({
  error: z.object({
    errors: z.array(z.object({ reason: z.string() })).default([]),
  }),
})

export const google: OAuthAdapter = {
  tokenUrl: "https://oauth2.googleapis.com/token",
  revokeUrl: "https://oauth2.googleapis.com/revoke",
  requiredScopes: [MODIFY_SCOPE],
  readClient: () => {
    const clientId = process.env.GOOGLE_CLIENT_ID
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET
    return clientId && clientSecret ? { clientId, clientSecret } : undefined
  },
  authorizationUrl: (clientId, request) => {
    const url = new URL(AUTHORIZATION_URL)
    url.search = new URLSearchParams({
      client_id: clientId,
      redirect_uri: request.redirectUri,
      response_type: "code",
      scope: MODIFY_SCOPE,
      state: request.state,
      code_challenge: request.codeChallenge,
      code_challenge_method: "S256",
      access_type: "offline",
      prompt: "consent",
      login_hint: request.address,
    }).toString()
    return url
  },
  lookUpAccount: async (accessToken) => {
    const response = await fetchWithToken(PROFILE_URL, accessToken)
    if (response.ok) {
      const { emailAddress } = profileSchema.parse(await response.json())
      return { status: "found", address: emailAddress }
    }

    const failure = profileErrorSchema.safeParse(
      await response.json().catch(() => undefined)
    )
    const hasNoMailbox = failure.data?.error.errors.some(
      ({ reason }) => reason === NO_MAILBOX_REASON
    )
    if (hasNoMailbox) return { status: "no-mailbox" }
    throw new CodedError(`gmail_profile_${response.status}`)
  },
}
