import { redirect } from "next/navigation"
import { requireSession } from "@/lib/session"
import { AUTH_ROUTES } from "@/modules/auth/constants"

export async function RedirectView(): Promise<React.ReactNode> {
  await requireSession()
  redirect(AUTH_ROUTES.onboarding)
}
