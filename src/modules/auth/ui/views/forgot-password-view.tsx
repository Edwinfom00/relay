import { redirectIfAuthenticated } from "@/modules/auth/server/queries"
import { ForgotPasswordSection } from "@/modules/auth/ui/components/forgot-password-section"

export async function ForgotPasswordView() {
  await redirectIfAuthenticated()
  return <ForgotPasswordSection />
}
