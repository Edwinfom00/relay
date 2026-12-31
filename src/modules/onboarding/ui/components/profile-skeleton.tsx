import { useTranslations } from "next-intl"
import { Skeleton } from "@/components/ui/skeleton"
import { OnboardingStage } from "@/modules/onboarding/ui/components/onboarding-stage"

export function ProfileSkeleton() {
  const t = useTranslations("common")

  return (
    <OnboardingStage step="profile">
      <div
        role="status"
        className="flex flex-1 flex-col items-center justify-center gap-5 px-5 pb-[42svh]"
      >
        <span className="sr-only">{t("loading")}</span>
        <Skeleton className="h-12 w-full max-w-md rounded-md" />
        <Skeleton className="h-12 w-full max-w-lg rounded-md" />
        <Skeleton className="h-12 w-full max-w-xl rounded-md" />
      </div>
    </OnboardingStage>
  )
}
