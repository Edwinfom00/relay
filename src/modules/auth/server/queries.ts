import "server-only"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { AUTH_ROUTES } from "@/modules/auth/constants"

export async function redirectIfAuthenticated() {
  const session = await getSession()
  if (session) redirect(AUTH_ROUTES.afterSignIn)
}
