import { useTranslations } from "next-intl"
import { ShowcasePanel } from "@/components/shared/showcase-panel"
import { CodeStampScene } from "@/modules/auth/ui/components/code-stamp-scene"

export function VerifyEmailShowcase() {
  const t = useTranslations("auth.verifyEmailShowcase")

  return (
    <ShowcasePanel
      title={t("title")}
      description={t("description")}
      promise={t("promise")}
    >
      <CodeStampScene />
    </ShowcasePanel>
  )
}
