import { RESET_TOKEN_PARAM } from "@/modules/auth/constants"
import { ResetLinkExpired } from "@/modules/auth/ui/components/reset-link-expired"
import { ResetPasswordSection } from "@/modules/auth/ui/components/reset-password-section"

type ResetPasswordViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function ResetPasswordView({
  searchParams,
}: ResetPasswordViewProps) {
  const token = (await searchParams)[RESET_TOKEN_PARAM]
  if (typeof token !== "string" || !token) return <ResetLinkExpired />

  return <ResetPasswordSection key={token} token={token} />
}
