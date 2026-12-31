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

  return (
    <Link
      href={STEP_ROUTES[currentStep]}
      className={cn(
        buttonVariants({ variant: "secondary" }),
        "h-10 w-full rounded-md"
      )}
    >
      {t("continue")}
    </Link>
  )
}
