import { redirect } from "next/navigation"
import { requireVerifiedSession } from "@/lib/session"
import { AUTH_ROUTES } from "@/modules/auth/constants"

export async function RedirectView(): Promise<React.ReactNode> {
  await requireVerifiedSession()
  redirect(AUTH_ROUTES.onboarding)
}
