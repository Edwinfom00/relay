import { getTranslations } from "next-intl/server"
import { EnvelopeMascot } from "@/components/shared/envelope-mascot"
import { requireVerifiedSession } from "@/lib/session"
import { signOutAction } from "@/modules/auth/server"
import { MailboxList } from "@/modules/onboarding/ui/components/mailbox-list"
import { SignOutButton } from "@/modules/onboarding/ui/components/sign-out-button"

export async function OnboardingView() {
  const [{ user }, t] = await Promise.all([
    requireVerifiedSession(),
    getTranslations("onboarding"),
  ])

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
      <MailboxList />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 text-sm wrap-anywhere text-muted-foreground">
          {t("signedInAs", { email: user.email })}
        </p>
        <SignOutButton signOut={signOutAction} />
      </div>
    </div>
  )
}
