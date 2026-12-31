import { getTranslations } from "next-intl/server"
import {
  AUTH_ACCOUNT_NOT_LINKED,
  AUTH_ERROR_MESSAGES,
  AUTH_ERROR_PARAM,
} from "@/modules/auth/constants"
import { redirectIfAuthenticated } from "@/modules/auth/server/queries"
import { SignInSection } from "@/modules/auth/ui/components/sign-in-section"

type SignInViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function callbackErrorMessage(error: string | string[]) {
  return error === AUTH_ACCOUNT_NOT_LINKED
    ? AUTH_ERROR_MESSAGES.accountNotLinked
    : AUTH_ERROR_MESSAGES.socialCallbackFailed
}

export async function SignInView({ searchParams }: SignInViewProps) {
  await redirectIfAuthenticated()
  const [params, t] = await Promise.all([
    searchParams,
    getTranslations("auth"),
  ])
  const callbackError = params[AUTH_ERROR_PARAM]

  return (
    <SignInSection
      notice={
        callbackError ? t(callbackErrorMessage(callbackError)) : undefined
      }
    />
  )
}
