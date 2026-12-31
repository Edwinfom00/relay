import Link from "next/link"
import { useTranslations } from "next-intl"
import { FormMessage } from "@/components/shared/form-message"
import { Button, buttonVariants } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"
import { OPENABLE_STATUSES } from "@/modules/onboarding/constants/sorting-line"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"
import type { useImportProgress } from "@/modules/onboarding/hooks/use-import-progress"
import { useOnboardingMessage } from "@/modules/onboarding/hooks/use-onboarding-message"

type SynchronizationActionsProps = ReturnType<typeof useImportProgress>

const ACTION_CLASS = "h-10 w-full rounded-md"

function NextAction({
  state: { status },
  isPending,
  openInbox,
  restart,
}: SynchronizationActionsProps) {
  const t = useTranslations("onboarding.synchronization")

  if (status === "accessLost" || status === "waiting") {
    const isLost = status === "accessLost"
    return (
      <Link
        href={
          isLost ? ONBOARDING_ROUTES.permission : ONBOARDING_ROUTES.provider
        }
        className={cn(
          buttonVariants({ variant: isLost ? "secondary" : "outline" }),
          ACTION_CLASS
        )}
      >
        {isLost ? t("reconnect") : t("changeMailbox")}
      </Link>
    )
  }

  const isFailed = status === "failed"
  const isPreparing = !isFailed && !OPENABLE_STATUSES.includes(status)
  const idleLabel = isFailed ? t("restart") : t("openInbox")
  const pendingLabel = isFailed ? t("restarting") : t("opening")
  const activeLabel = isPending ? pendingLabel : idleLabel

  return (
    <Button
      variant="secondary"
      className={ACTION_CLASS}
      disabled={isPending || isPreparing}
      onClick={isFailed ? restart : openInbox}
    >
      {(isPending || isPreparing) && <Spinner data-icon="inline-start" />}
      {isPreparing ? t("preparing") : activeLabel}
    </Button>
  )
}

export function SynchronizationActions(props: SynchronizationActionsProps) {
  const translate = useOnboardingMessage()

  return (
    <div className="flex w-full max-w-72 flex-col items-center gap-3 motion-safe:animate-in motion-safe:delay-300 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in">
      <FormMessage message={translate(props.formError)} />
      <NextAction {...props} />
    </div>
  )
}
