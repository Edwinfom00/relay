import "server-only"
import { redirect } from "next/navigation"
import { requireVerifiedSession } from "@/lib/session"
import type { OnboardingStep } from "@/modules/onboarding/@types"
import {
  ONBOARDING_ROUTES,
  ONBOARDING_STEPS,
} from "@/modules/onboarding/constants/steps"
import { getImportState } from "./import-state"
import { getCurrentStep } from "./progress"

export async function requireStep(step: OnboardingStep) {
  const session = await requireVerifiedSession()
  const currentStep = await getCurrentStep(session.user.id)
  if (ONBOARDING_STEPS.indexOf(currentStep) < ONBOARDING_STEPS.indexOf(step)) {
    redirect(ONBOARDING_ROUTES.index)
  }
  if (currentStep === "synchronization" && step !== "synchronization") {
    const importState = await getImportState()
    if (importState?.isLocked) redirect(ONBOARDING_ROUTES.synchronization)
  }
  return session
}
