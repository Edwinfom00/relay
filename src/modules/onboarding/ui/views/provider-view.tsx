import { getMailChoice } from "@/modules/onboarding/server/progress"
import { requireStep } from "@/modules/onboarding/server/require-step"
import { OnboardingStage } from "@/modules/onboarding/ui/components/onboarding-stage"
import { ProviderSection } from "@/modules/onboarding/ui/components/provider-section"

export async function ProviderView() {
  const { user } = await requireStep("provider")
  const mailChoice = await getMailChoice(user.id)

  return (
    <OnboardingStage step="provider">
      <ProviderSection
        defaultValues={{
          mailAddress: mailChoice?.mailAddress ?? user.email,
          mailProvider: mailChoice?.mailProvider ?? null,
        }}
      />
    </OnboardingStage>
  )
}
