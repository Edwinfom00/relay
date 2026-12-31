import { useTranslations } from "next-intl"
import { ShowcasePanel } from "@/components/shared/showcase-panel"
import { PostBoxWall } from "@/modules/onboarding/ui/components/post-box-wall"

export function OnboardingShowcase() {
  const t = useTranslations("onboarding.showcase")

  return (
    <ShowcasePanel
      title={t("title")}
      description={t("description")}
      promise={t("promise")}
    >
      <PostBoxWall />
    </ShowcasePanel>
  )
}
