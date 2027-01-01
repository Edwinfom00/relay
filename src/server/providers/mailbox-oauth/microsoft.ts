import "server-only"
import { z } from "zod"
import { CodedError } from "@/lib/error-code"
import { fetchWithToken } from "./request"
import type { OAuthAdapter } from "./types"

const AUTHORITY = "https://login.microsoftonline.com/common/oauth2/v2.0"

const GRAPH_URL = "https://graph.microsoft.com/v1.0"

const REQUIRED_SCOPES = ["Mail.ReadWrite", "Mail.Send"]

const accountSchema = z.object({
  mail: z.string().nullish(),
  userPrincipalName: z.string(),
})

export const microsoft: OAuthAdapter = {
  tokenUrl: `${AUTHORITY}/token`,
  requiredScopes: REQUIRED_SCOPES,
  readClient: () => {
    const clientId = process.env.MICROSOFT_CLIENT_ID
    const clientSecret = process.env.MICROSOFT_CLIENT_SECRET
    return clientId && clientSecret ? { clientId, clientSecret } : undefined
  },
  authorizationUrl: (clientId, request) => {
    const url = new URL(`${AUTHORITY}/authorize`)
    url.search = new URLSearchParams({
      client_id: clientId,
      redirect_uri: request.redirectUri,
      response_type: "code",
      response_mode: "query",
      scope: ["offline_access", "User.Read", ...REQUIRED_SCOPES].join(" "),
      state: request.state,
      code_challenge: request.codeChallenge,
      code_challenge_method: "S256",
      prompt: "select_account",
      login_hint: request.address,
    }).toString()
    return url
  },
  lookUpAccount: async (accessToken) => {
    const [account, inbox] = await Promise.all([
      fetchWithToken(
        `${GRAPH_URL}/me?$select=mail,userPrincipalName`,
        accessToken
      ),
      fetchWithToken(
        `${GRAPH_URL}/me/mailFolders/inbox?$select=id`,
        accessToken
      ),
    ])
    if (inbox.status === 404) return { status: "no-mailbox" }
    if (!account.ok || !inbox.ok) {
      throw new CodedError(`graph_${account.status}_${inbox.status}`)
    }
    const { mail, userPrincipalName } = accountSchema.parse(
      await account.json()
    )
    return { status: "found", address: mail || userPrincipalName }
  },
}
