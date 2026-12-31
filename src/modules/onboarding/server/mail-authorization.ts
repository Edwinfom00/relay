import "server-only"
import { timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"
import { z } from "zod"
import { appUrl } from "@/lib/app-url"
import { errorCode } from "@/lib/error-code"
import {
  canSealSecrets,
  connectMailbox,
  type MailboxActor,
} from "@/modules/accounts/server"
import {
  MAIL_CALLBACK_PATH,
  type AccessIssue,
} from "@/lib/mail-access"
import {
  exchangeCode,
  isOAuthMailProvider,
  startAuthorization,
  type OAuthMailProvider,
} from "@/server/providers/mailbox-oauth"
import type { MailChoice } from "./require-mail-choice"

const AUTHORIZATION_COOKIE = "relay-mail-authorization"

const AUTHORIZATION_LIFETIME_SECONDS = 10 * 60

const ADMIN_APPROVAL_ERROR =
  /admin_policy_enforced|consent_required|AADSTS(?:65001|90093|90094|90095|900981)\b/

const additionSchema = z.object({
  workspaceId: z.string(),
  name: z.string().nullable(),
  importsOlderMail: z.boolean(),
})

const authorizationSchema = z.object({
  provider: z.string(),
  state: z.string(),
  codeVerifier: z.string(),
  addition: additionSchema.optional(),
})

type MailboxAddition = z.infer<typeof additionSchema>

export type AddedMailboxSettings = Omit<MailboxAddition, "workspaceId">

export type SavedAuthorization = z.infer<typeof authorizationSchema>

type AuthorizationResult =
  | { ok: true; mailboxId: string }
  | { ok: false; issue: AccessIssue }

function callbackUrl(provider: OAuthMailProvider) {
  return appUrl(`${MAIL_CALLBACK_PATH}/${provider}`)
}

function isSameState(first: string, second: string) {
  const firstBytes = Buffer.from(first)
  const secondBytes = Buffer.from(second)
  return (
    firstBytes.length === secondBytes.length &&
    timingSafeEqual(firstBytes, secondBytes)
  )
}

export async function prepareAuthorization(
  { address, provider }: MailChoice,
  addition?: MailboxAddition
) {
  if (!isOAuthMailProvider(provider) || !canSealSecrets()) return undefined

  const redirectUri = callbackUrl(provider)
  const authorization = startAuthorization(provider, { redirectUri, address })
  if (!authorization) {
    console.error(`[onboarding] The ${provider} OAuth client is not set`)
    return undefined
  }

  const { url, state, codeVerifier } = authorization
  const cookieStore = await cookies()
  cookieStore.set(
    AUTHORIZATION_COOKIE,
    JSON.stringify({ provider, state, codeVerifier, addition }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: redirectUri.startsWith("https:"),
      path: MAIL_CALLBACK_PATH,
      maxAge: AUTHORIZATION_LIFETIME_SECONDS,
    }
  )
  return url
}

export async function takeAuthorization() {
  const cookieStore = await cookies()
  const saved = cookieStore.get(AUTHORIZATION_COOKIE)?.value
  cookieStore.delete({ name: AUTHORIZATION_COOKIE, path: MAIL_CALLBACK_PATH })
  if (!saved) return undefined

  try {
    return authorizationSchema.parse(JSON.parse(saved))
  } catch {
    return undefined
  }
}

function describeRefusal(params: URLSearchParams): AccessIssue {
  const details = `${params.get("error")} ${params.get("error_description")}`
  if (ADMIN_APPROVAL_ERROR.test(details)) return "adminApproval"
  return params.get("error") === "access_denied" ? "cancelled" : "failed"
}

export async function completeAuthorization(
  actor: MailboxActor,
  authorization: SavedAuthorization,
  provider: string,
  params: URLSearchParams
): Promise<AuthorizationResult> {
  const isExpected =
    authorization.provider === provider &&
    isSameState(authorization.state, params.get("state") ?? "")
  if (!isExpected || !isOAuthMailProvider(provider)) {
    return { ok: false, issue: "failed" }
  }
  if (params.has("error")) return { ok: false, issue: describeRefusal(params) }

  const code = params.get("code")
  if (!code) return { ok: false, issue: "failed" }

  try {
    const granted = await exchangeCode(provider, {
      redirectUri: callbackUrl(provider),
      code,
      codeVerifier: authorization.codeVerifier,
    })
    if (granted.status === "missing-scope") {
      return { ok: false, issue: "missingScope" }
    }
    if (granted.status === "no-mailbox") {
      return { ok: false, issue: "noMailbox" }
    }

    const { address, scopes, accessToken, refreshToken, expiresAt } = granted
    const connected = await connectMailbox(actor, {
      address,
      provider,
      secret: { kind: "oauth", accessToken, refreshToken, expiresAt },
      scopes,
    })
    return connected.status === "connected"
      ? { ok: true, mailboxId: connected.mailboxId }
      : { ok: false, issue: "alreadyConnected" }
  } catch (error) {
    console.error(
      `[onboarding] ${provider} access could not be completed`,
      errorCode(error)
    )
    return { ok: false, issue: "failed" }
  }
}
