import { useTranslations } from "next-intl"
import { ShowcasePanel } from "@/components/shared/showcase-panel"
import { AddressedEnvelope } from "@/modules/auth/ui/components/addressed-envelope"

export function SignUpShowcase() {
  const t = useTranslations("auth.signUpShowcase")

  return (
    <ShowcasePanel
      title={t("title")}
      description={t("description")}
      promise={t("promise")}
    >
      <AddressedEnvelope />
    </ShowcasePanel>
  )
}
