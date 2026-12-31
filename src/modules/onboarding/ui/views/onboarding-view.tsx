import { getTranslations } from "next-intl/server"
import { EnvelopeMascot } from "@/components/shared/envelope-mascot"
import { requireVerifiedSession } from "@/lib/session"
import { signOutAction } from "@/modules/auth/server"
import { getImportState } from "@/modules/onboarding/server/import-state"
import { getCurrentStep } from "@/modules/onboarding/server/progress"
import { ContinueLink } from "@/modules/onboarding/ui/components/continue-link"
import { SignOutButton } from "@/modules/onboarding/ui/components/sign-out-button"
import { StepGuide } from "@/modules/onboarding/ui/components/step-guide"

export async function OnboardingView() {
  const [{ user }, t] = await Promise.all([
    requireVerifiedSession(),
    getTranslations("onboarding"),
  ])
  const currentStep = await getCurrentStep(user.id)
  const importState =
    currentStep === "synchronization" ? await getImportState() : undefined

  return (
    <div className="flex flex-col gap-8 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:slide-in-from-bottom-3">
      <div className="flex flex-col items-start gap-4">
        <EnvelopeMascot mood="idle" className="lg:hidden" />
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="site-form-title wrap-anywhere">
            {t("title", { name: user.name })}
          </h1>
          <p className="site-body text-muted-foreground">{t("description")}</p>
        </div>
      </div>
      <StepGuide
        currentStep={currentStep}
        isLocked={!!importState?.isLocked}
      />
      <ContinueLink currentStep={currentStep} importState={importState} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 text-sm wrap-anywhere text-muted-foreground">
          {t("signedInAs", { email: user.email })}
        </p>
        <SignOutButton signOut={signOutAction} />
      </div>
    </div>
  )
}
