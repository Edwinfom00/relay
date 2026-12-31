import Link from "next/link"
import { useTranslations } from "next-intl"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { ImportState, OnboardingStep } from "@/modules/onboarding/@types"
import {
  ONBOARDING_ROUTES,
  STEP_ROUTES,
} from "@/modules/onboarding/constants/steps"
import { ImportStatus } from "@/modules/onboarding/ui/components/import-status"

type ContinueLinkProps = {
  currentStep: OnboardingStep
  importState?: ImportState
}

export function ContinueLink({
  currentStep,
  importState,
}: ContinueLinkProps) {
  const t = useTranslations("onboarding")
  if (importState) return <ImportStatus state={importState} />

  return (
    <Link
      href={STEP_ROUTES[currentStep] ?? ONBOARDING_ROUTES.import}
      className={cn(
        buttonVariants({ variant: "secondary" }),
        "h-10 w-full rounded-md"
      )}
    >
      {t("continue")}
    </Link>
  )
}
