import { redirectIfAuthenticated } from "@/modules/auth/server/queries"
import { SignUpSection } from "@/modules/auth/ui/components/sign-up-section"

export async function SignUpView() {
  await redirectIfAuthenticated()
  return <SignUpSection />
}
