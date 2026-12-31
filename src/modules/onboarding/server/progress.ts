import "server-only"
import { eq, inArray } from "drizzle-orm"
import { db } from "@/db"
import { onboardingProgress } from "@/db/onboarding-schema"
import type { OnboardingStep } from "@/modules/onboarding/@types"
import { ONBOARDING_STEPS } from "@/modules/onboarding/constants/steps"

export async function getCurrentStep(userId: string): Promise<OnboardingStep> {
  const [progress] = await db
    .select({ currentStep: onboardingProgress.currentStep })
    .from(onboardingProgress)
    .where(eq(onboardingProgress.userId, userId))
  return progress?.currentStep ?? ONBOARDING_STEPS[0]
}

export async function completeStep(userId: string, step: OnboardingStep) {
  const stepIndex = ONBOARDING_STEPS.indexOf(step)
  const nextStep = ONBOARDING_STEPS[stepIndex + 1] ?? step

  await db
    .insert(onboardingProgress)
    .values({ userId, currentStep: nextStep })
    .onConflictDoUpdate({
      target: onboardingProgress.userId,
      set: { currentStep: nextStep, updatedAt: new Date() },
      setWhere: inArray(
        onboardingProgress.currentStep,
        ONBOARDING_STEPS.slice(0, stepIndex + 1)
      ),
    })
}
