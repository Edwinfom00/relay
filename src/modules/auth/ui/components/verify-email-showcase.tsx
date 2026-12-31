import { useTranslations } from "next-intl"
import { ShowcasePanel } from "@/components/shared/showcase-panel"
import { CodeLetterScene } from "@/modules/auth/ui/components/code-letter-scene"

export function VerifyEmailShowcase() {
  const t = useTranslations("auth.verifyEmailShowcase")

  return (
    <ShowcasePanel
      title={t("title")}
      description={t("description")}
      promise={t("promise")}
    >
      <CodeLetterScene />
    </ShowcasePanel>
  )
}
