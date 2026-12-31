import { useTranslations } from "next-intl"
import { ShowcasePanel } from "@/components/shared/showcase-panel"
import { KeyCuttingScene } from "@/modules/auth/ui/components/key-cutting-scene"

export function ResetPasswordShowcase() {
  const t = useTranslations("auth.resetPasswordShowcase")

  return (
    <ShowcasePanel
      title={t("title")}
      description={t("description")}
      promise={t("promise")}
    >
      <KeyCuttingScene />
    </ShowcasePanel>
  )
}
