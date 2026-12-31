import "server-only"
import { and, eq, inArray, isNull } from "drizzle-orm"
import { db } from "@/db"
import { onboardingProgress } from "@/db/onboarding-schema"
import type { OnboardingStep } from "@/modules/onboarding/@types"
import { ONBOARDING_STEPS } from "@/modules/onboarding/constants/steps"
import type { ChooseProviderValues } from "@/modules/onboarding/validators/choose-provider"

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

export async function returnToStep(userId: string, step: OnboardingStep) {
  const laterSteps = ONBOARDING_STEPS.slice(ONBOARDING_STEPS.indexOf(step) + 1)
  await db
    .update(onboardingProgress)
    .set({ currentStep: step })
    .where(
      and(
        eq(onboardingProgress.userId, userId),
        inArray(onboardingProgress.currentStep, laterSteps)
      )
    )
}

export async function saveMailboxId(userId: string, mailboxId: string) {
  await db
    .update(onboardingProgress)
    .set({ mailboxId })
    .where(eq(onboardingProgress.userId, userId))
}

export async function completeOnboarding(userId: string) {
  await db
    .update(onboardingProgress)
    .set({ completedAt: new Date() })
    .where(
      and(
        eq(onboardingProgress.userId, userId),
        isNull(onboardingProgress.completedAt)
      )
    )
}

export async function hasCompletedOnboarding(userId: string) {
  const [progress] = await db
    .select({ completedAt: onboardingProgress.completedAt })
    .from(onboardingProgress)
    .where(eq(onboardingProgress.userId, userId))
  return !!progress?.completedAt
}

export async function getMailChoice(userId: string) {
  const [choice] = await db
    .select({
      mailAddress: onboardingProgress.mailAddress,
      mailProvider: onboardingProgress.mailProvider,
      mailboxId: onboardingProgress.mailboxId,
    })
    .from(onboardingProgress)
    .where(eq(onboardingProgress.userId, userId))
  return choice
}

export async function saveMailChoice(
  userId: string,
  choice: ChooseProviderValues
) {
  await db
    .update(onboardingProgress)
    .set(choice)
    .where(eq(onboardingProgress.userId, userId))
}
