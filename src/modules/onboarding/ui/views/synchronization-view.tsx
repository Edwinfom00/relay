import { redirect } from "next/navigation"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"
import { getImportState } from "@/modules/onboarding/server/import-state"
import { requireStep } from "@/modules/onboarding/server/require-step"
import { OnboardingStage } from "@/modules/onboarding/ui/components/onboarding-stage"
import { SynchronizationSection } from "@/modules/onboarding/ui/components/synchronization-section"

export async function SynchronizationView() {
  await requireStep("synchronization")
  const importState = await getImportState()
  if (!importState) redirect(ONBOARDING_ROUTES.permission)

  return (
    <OnboardingStage step="synchronization">
      <SynchronizationSection initialState={importState} />
    </OnboardingStage>
  )
}
