import "server-only"
import { createHash, randomBytes } from "node:crypto"
import { z } from "zod"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { CodedError } from "@/lib/error-code"
import { google } from "./google"
import { microsoft } from "./microsoft"
import { postForm } from "./request"
import type { OAuthAdapter } from "./types"

type StartRequest = {
  redirectUri: string
  address: string
}

type ExchangeRequest = {
  redirectUri: string
  code: string
  codeVerifier: string
}

type ExchangeResult =
  | {
      status: "granted"
      address: string
      accessToken: string
      refreshToken: string
      expiresAt: number
      scopes: string[]
    }
  | { status: "missing-scope" }
  | { status: "no-mailbox" }

const ADAPTERS = {
  gmail: google,
  outlook: microsoft,
} satisfies Partial<Record<MailProvider, OAuthAdapter>>

export type OAuthMailProvider = keyof typeof ADAPTERS

const tokenSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  expires_in: z.number(),
  scope: z.string(),
})

const refusalSchema = z.object({ error: z.string() })

const TOKEN_BYTES = 32

export function isOAuthMailProvider(
  provider: string
): provider is OAuthMailProvider {
  return Object.hasOwn(ADAPTERS, provider)
}

export function startAuthorization(
  provider: OAuthMailProvider,
  { redirectUri, address }: StartRequest
) {
  const adapter: OAuthAdapter = ADAPTERS[provider]
  const client = adapter.readClient()
  if (!client) return undefined

  const state = randomBytes(TOKEN_BYTES).toString("base64url")
  const codeVerifier = randomBytes(TOKEN_BYTES).toString("base64url")
  const codeChallenge = createHash("sha256")
    .update(codeVerifier)
    .digest("base64url")
  const url = adapter.authorizationUrl(client.clientId, {
    redirectUri,
    state,
    codeChallenge,
    address,
  })
  return { url: url.toString(), state, codeVerifier }
}

function includesScope(scopes: string[], required: string) {
  return scopes.some((scope) => {
    const granted = scope.toLowerCase()
    const wanted = required.toLowerCase()
    return granted === wanted || granted.endsWith(`/${wanted}`)
  })
}

export async function exchangeCode(
  provider: OAuthMailProvider,
  { redirectUri, code, codeVerifier }: ExchangeRequest
): Promise<ExchangeResult> {
  const adapter: OAuthAdapter = ADAPTERS[provider]
  const client = adapter.readClient()
  if (!client) throw new CodedError(`${provider}_client_missing`)

  const response = await postForm(adapter.tokenUrl, {
    grant_type: "authorization_code",
    client_id: client.clientId,
    client_secret: client.clientSecret,
    redirect_uri: redirectUri,
    code,
    code_verifier: codeVerifier,
  })
  if (!response.ok) {
    const refusal = refusalSchema.safeParse(
      await response.json().catch(() => undefined)
    )
    throw new CodedError(
      `${provider}_token_${refusal.data?.error ?? response.status}`
    )
  }

  const payload: unknown = await response.json()
  const granted = z.object({ scope: z.string() }).parse(payload)
  const scopes = granted.scope.split(" ").filter(Boolean)
  if (!includesScope(scopes, adapter.readScope)) {
    return { status: "missing-scope" }
  }

  const token = tokenSchema.parse(payload)
  const account = await adapter.lookUpAccount(token.access_token)
  if (account.status === "no-mailbox") return account

  return {
    status: "granted",
    address: account.address,
    accessToken: token.access_token,
    refreshToken: token.refresh_token,
    expiresAt: Date.now() + token.expires_in * 1_000,
    scopes,
  }
}

export async function revokeAccess(provider: MailProvider, token: string) {
  if (!isOAuthMailProvider(provider)) return
  const adapter: OAuthAdapter = ADAPTERS[provider]
  if (!adapter.revokeUrl) return
  const response = await postForm(adapter.revokeUrl, { token })
  if (!response.ok) {
    throw new CodedError(`${provider}_revocation_${response.status}`)
  }
}
