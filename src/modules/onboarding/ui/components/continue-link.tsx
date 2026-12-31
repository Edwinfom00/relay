import Link from "next/link"
import { useTranslations } from "next-intl"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { OnboardingStep } from "@/modules/onboarding/@types"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"

type ContinueLinkProps = {
  currentStep: OnboardingStep
}

export function ContinueLink({ currentStep }: ContinueLinkProps) {
  const t = useTranslations("onboarding")

  if (currentStep === "profile") {
    return (
      <Link
        href={ONBOARDING_ROUTES.profile}
        className={cn(
          buttonVariants({ variant: "secondary" }),
          "h-10 w-full rounded-md"
        )}
      >
        {t("continue")}
      </Link>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <p role="status" className="text-sm text-muted-foreground">
        {t("nextStepSoon")}
      </p>
      <Link
        href={ONBOARDING_ROUTES.profile}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-10 w-full rounded-md"
        )}
      >
        {t("editProfile")}
      </Link>
    </div>
  )
}
