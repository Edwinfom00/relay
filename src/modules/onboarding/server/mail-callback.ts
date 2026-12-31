import "server-only"
import { redirect } from "next/navigation"
import type { NextRequest } from "next/server"
import { ACCESS_ISSUE_PARAM } from "@/modules/onboarding/constants/mail-access"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"
import { completeAuthorization } from "./mail-authorization"
import { requireMailChoice } from "./require-mail-choice"

export async function handleMailCallback(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { actor, choice } = await requireMailChoice()
  const { provider } = await params
  const issue = await completeAuthorization(
    actor,
    choice,
    provider,
    request.nextUrl.searchParams
  )
  redirect(
    issue
      ? `${ONBOARDING_ROUTES.permission}?${ACCESS_ISSUE_PARAM}=${issue}`
      : ONBOARDING_ROUTES.permission
  )
}
