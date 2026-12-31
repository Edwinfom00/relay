import { redirect } from "next/navigation"
import { requireVerifiedSession } from "@/lib/session"
import { AUTH_ROUTES } from "@/modules/auth/constants"
import { hasCompletedOnboarding } from "@/modules/onboarding/server"

export async function RedirectView(): Promise<React.ReactNode> {
  const { user } = await requireVerifiedSession()
  const isOnboarded = await hasCompletedOnboarding(user.id)
  redirect(isOnboarded ? AUTH_ROUTES.inbox : AUTH_ROUTES.onboarding)
}
