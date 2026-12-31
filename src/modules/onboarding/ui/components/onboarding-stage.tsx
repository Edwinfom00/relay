import Link from "next/link"
import { useTranslations } from "next-intl"
import { Logo } from "@/components/shared/logo"
import { SiteSurface } from "@/components/shared/site-surface"
import { ThemeSwitcher } from "@/components/shared/theme-switcher"
import type { OnboardingStep } from "@/modules/onboarding/@types"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"
import { OnboardingProgress } from "@/modules/onboarding/ui/components/onboarding-progress"

type OnboardingStageProps = {
  step: OnboardingStep
  children: React.ReactNode
}

export function OnboardingStage({ step, children }: OnboardingStageProps) {
  const t = useTranslations("onboarding")

  return (
    <SiteSurface className="min-h-svh overflow-x-clip">
      <header className="grid grid-cols-[1fr_auto_1fr] items-center px-5 py-5 sm:px-8">
        <Link
          href={ONBOARDING_ROUTES.index}
          aria-label={t("backToOverview")}
          className="justify-self-start rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Logo />
        </Link>
        <OnboardingProgress step={step} />
        <ThemeSwitcher className="justify-self-end" />
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </SiteSurface>
  )
}
