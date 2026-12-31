import "server-only"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getSession } from "@/lib/session"
import {
  AUTH_ROUTES,
  EMAIL_VERIFICATION_PURPOSE,
} from "@/modules/auth/constants"

export async function redirectIfAuthenticated() {
  const session = await getSession()
  if (session) redirect(AUTH_ROUTES.afterSignIn)
}

export async function hasActiveVerificationCode(email: string) {
  const { otp } = await auth.api.getVerificationOTP({
    query: { email, type: EMAIL_VERIFICATION_PURPOSE },
  })
  return otp !== null
}
