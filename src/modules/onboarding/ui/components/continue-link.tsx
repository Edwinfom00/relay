import Link from "next/link"
import { useTranslations } from "next-intl"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { OnboardingStep } from "@/modules/onboarding/@types"
import { STEP_ROUTES } from "@/modules/onboarding/constants/steps"

type ContinueLinkProps = {
  currentStep: OnboardingStep
}

export function ContinueLink({ currentStep }: ContinueLinkProps) {
  const t = useTranslations("onboarding")
  const route = STEP_ROUTES[currentStep]

  if (!route) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {t("nextStepSoon")}
      </p>
    )
  }

  return (
    <Link
      href={route}
      className={cn(
        buttonVariants({ variant: "secondary" }),
        "h-10 w-full rounded-md"
      )}
    >
      {t("continue")}
    </Link>
  )
}
