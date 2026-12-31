import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import type { OnboardingStep } from "@/modules/onboarding/@types"
import { ONBOARDING_STEPS } from "@/modules/onboarding/constants/steps"

type OnboardingProgressProps = {
  step: OnboardingStep
}

export function OnboardingProgress({ step }: OnboardingProgressProps) {
  const t = useTranslations("onboarding")
  const currentIndex = ONBOARDING_STEPS.indexOf(step)

  return (
    <div className="flex items-center gap-3">
      <p className="text-sm whitespace-nowrap text-muted-foreground max-sm:sr-only">
        {t("progress", {
          current: currentIndex + 1,
          total: ONBOARDING_STEPS.length,
        })}
      </p>
      <div aria-hidden="true" className="flex items-center gap-1.5">
        {ONBOARDING_STEPS.map((candidate, index) => (
          <span
            key={candidate}
            className={cn(
              "h-1.5 rounded-full",
              index === currentIndex ? "w-8 bg-secondary" : "w-1.5",
              index < currentIndex && "bg-secondary",
              index > currentIndex && "bg-foreground/20"
            )}
          />
        ))}
      </div>
    </div>
  )
}
