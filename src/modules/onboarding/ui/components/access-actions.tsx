import Link from "next/link"
import { useTranslations } from "next-intl"
import { FormMessage } from "@/components/shared/form-message"
import { SubmitButton } from "@/components/shared/submit-button"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"

type AccessActionsProps = {
  message?: string
  isPending: boolean
  label: string
  pendingLabel: string
}

export function AccessActions({
  message,
  isPending,
  label,
  pendingLabel,
}: AccessActionsProps) {
  const t = useTranslations("onboarding.permission")

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3 motion-safe:animate-in motion-safe:delay-300 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in">
      <FormMessage message={message} />
      <div className="flex w-full max-w-72 gap-2">
        <Link
          href={ONBOARDING_ROUTES.provider}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 rounded-md px-5"
          )}
        >
          {t("back")}
        </Link>
        <div className="flex-1">
          <SubmitButton
            isPending={isPending}
            label={label}
            pendingLabel={pendingLabel}
          />
        </div>
      </div>
    </div>
  )
}
