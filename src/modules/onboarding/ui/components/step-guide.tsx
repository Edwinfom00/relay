import { CheckIcon } from "lucide-react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import type { OnboardingStep } from "@/modules/onboarding/@types"
import {
  ONBOARDING_STEPS,
  STEP_ROUTES,
} from "@/modules/onboarding/constants/steps"

type StepGuideProps = {
  currentStep: OnboardingStep
  isLocked: boolean
}

export function StepGuide({ currentStep, isLocked }: StepGuideProps) {
  const t = useTranslations("onboarding")
  const currentIndex = ONBOARDING_STEPS.indexOf(currentStep)

  return (
    <section aria-labelledby="step-guide-title" className="flex flex-col gap-5">
      <h2 id="step-guide-title" className="site-heading">
        {t("guideTitle")}
      </h2>
      <ol className="flex flex-col">
        {ONBOARDING_STEPS.map((step, index) => {
          const isDone = index < currentIndex
          const isCurrent = index === currentIndex
          const isEditable = isDone && (!isLocked || step === "profile")
          const editRoute = isEditable ? STEP_ROUTES[step] : undefined
          return (
            <li
              key={step}
              aria-current={isCurrent ? "step" : undefined}
              className="group/step relative flex gap-4 pb-4 last:pb-0 motion-safe:animate-in motion-safe:duration-500 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-3"
              style={{ animationDelay: `${150 + index * 70}ms` }}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-7 bottom-0 left-3.5 w-px group-last/step:hidden",
                  isDone ? "bg-secondary" : "bg-border"
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-medium tabular-nums",
                  isDone || isCurrent
                    ? "border-secondary bg-secondary text-secondary-foreground"
                    : "text-muted-foreground"
                )}
              >
                {isDone ? <CheckIcon className="size-4" /> : index + 1}
              </span>
              <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
                <p
                  className={cn(
                    "text-base font-medium",
                    !isDone && !isCurrent && "text-muted-foreground"
                  )}
                >
                  {t(`steps.${step}.title`)}
                  {isDone && <span className="sr-only"> {t("stepDone")}</span>}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t(`steps.${step}.description`)}
                </p>
              </div>
              {editRoute && (
                <Link
                  href={editRoute}
                  aria-label={t("editStep", { step: t(`steps.${step}.title`) })}
                  className="ml-auto h-fit rounded-sm pt-0.5 text-sm font-medium underline underline-offset-4 outline-none hover:text-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {t("edit")}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
