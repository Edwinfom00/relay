import { useTranslations } from "next-intl"
import { ShowcasePanel } from "@/components/shared/showcase-panel"
import { AgentDemo } from "@/modules/auth/ui/components/agent-demo"

export function SignInShowcase() {
  const t = useTranslations("auth.showcase")

  return (
    <ShowcasePanel title={t("title")} description={t("description")}>
      <AgentDemo />
    </ShowcasePanel>
  )
}
