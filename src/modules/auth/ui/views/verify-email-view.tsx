import { redirect } from "next/navigation"
import { requireSession } from "@/lib/session"
import { AUTH_ROUTES } from "@/modules/auth/constants"
import { hasActiveVerificationCode } from "@/modules/auth/server/queries"
import { VerifyEmailSection } from "@/modules/auth/ui/components/verify-email-section"

export async function VerifyEmailView() {
  const { user } = await requireSession()
  if (user.emailVerified) redirect(AUTH_ROUTES.afterSignIn)

  return (
    <VerifyEmailSection
      email={user.email}
      hasActiveCode={await hasActiveVerificationCode(user.email)}
    />
  )
}
