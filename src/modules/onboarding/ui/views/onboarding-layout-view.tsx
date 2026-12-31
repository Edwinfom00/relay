import { SplitSurface } from "@/components/shared/split-surface"
import { OnboardingShowcase } from "@/modules/onboarding/ui/components/onboarding-showcase"

type OnboardingLayoutViewProps = {
  children: React.ReactNode
}

export function OnboardingLayoutView({ children }: OnboardingLayoutViewProps) {
  return <SplitSurface panel={<OnboardingShowcase />}>{children}</SplitSurface>
}
