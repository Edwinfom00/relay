import { useTranslations } from "next-intl"
import { ShowcasePanel } from "@/components/shared/showcase-panel"
import { KeyEnvelopeScene } from "@/modules/auth/ui/components/key-envelope-scene"

export function ForgotPasswordShowcase() {
  const t = useTranslations("auth.forgotPasswordShowcase")

  return (
    <ShowcasePanel
      title={t("title")}
      description={t("description")}
      promise={t("promise")}
    >
      <KeyEnvelopeScene />
    </ShowcasePanel>
  )
}
