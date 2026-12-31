import "server-only"
import { redirect } from "next/navigation"
import type { NextRequest } from "next/server"
import { errorCode } from "@/lib/error-code"
import { ACCESS_ISSUE_PARAM, type AccessIssue } from "@/lib/mail-access"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"
import { finishAddedMailbox } from "./added-mailbox"
import {
  completeAuthorization,
  takeAuthorization,
  type SavedAuthorization,
} from "./mail-authorization"
import { linkMailbox } from "./mailbox-link"
import { requireMailChoice } from "./require-mail-choice"

async function finishFirstMailbox(
  authorization: SavedAuthorization | undefined,
  provider: string,
  params: URLSearchParams
): Promise<AccessIssue | undefined> {
  const { actor, choice } = await requireMailChoice()
  if (!authorization || choice.provider !== provider) return "failed"

  const result = await completeAuthorization(
    actor,
    authorization,
    provider,
    params
  )
  if (!result.ok) return result.issue

  try {
    await linkMailbox(actor.userId, result.mailboxId)
  } catch (error) {
    console.error("[onboarding] Mailbox was not linked", errorCode(error))
    return "failed"
  }
}

export async function handleMailCallback(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params
  const { searchParams } = request.nextUrl
  const authorization = await takeAuthorization()

  if (authorization?.addition) {
    redirect(
      await finishAddedMailbox(
        authorization,
        authorization.addition,
        provider,
        searchParams
      )
    )
  }

  const issue = await finishFirstMailbox(authorization, provider, searchParams)
  redirect(
    issue
      ? `${ONBOARDING_ROUTES.permission}?${ACCESS_ISSUE_PARAM}=${issue}`
      : ONBOARDING_ROUTES.permission
  )
}
