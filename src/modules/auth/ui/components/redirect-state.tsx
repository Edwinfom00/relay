import { useTranslations } from "next-intl"
import { AuthHeader } from "@/modules/auth/ui/components/auth-header"
import { EnvelopeMascot } from "@/modules/auth/ui/components/envelope-mascot"

export function RedirectState() {
  const t = useTranslations("auth.redirect")

  return (
    <div role="status" className="flex flex-col items-start gap-6">
      <EnvelopeMascot mood="sending" />
      <AuthHeader title={t("title")} description={t("description")} />
    </div>
  )
}
