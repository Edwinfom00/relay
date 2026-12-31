import { useTranslations } from "next-intl"
import { ShowcasePanel } from "@/components/shared/showcase-panel"
import { ShowcaseSortingLine } from "@/modules/auth/ui/components/showcase-sorting-line"

export function SignInShowcase() {
  const t = useTranslations("auth.showcase")

  return (
    <ShowcasePanel
      title={t("title")}
      description={t("description")}
      promise={t("promise")}
    >
      <ShowcaseSortingLine />
    </ShowcasePanel>
  )
}
