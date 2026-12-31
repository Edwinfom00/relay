import { MailPlusIcon } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { requireSession } from "@/lib/session"
import { signOutAction } from "@/modules/auth/server"
import { SignOutButton } from "@/modules/onboarding/ui/components/sign-out-button"

export async function OnboardingView() {
  const [{ user }, t] = await Promise.all([
    requireSession(),
    getTranslations("onboarding"),
  ])

  return (
    <div className="flex flex-col gap-6 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in">
      <div className="flex flex-col gap-1">
        <h1 className="app-title">{t("title", { name: user.name })}</h1>
        <p className="app-body text-muted-foreground">{t("description")}</p>
      </div>
      <section className="flex gap-3 border-y py-5">
        <MailPlusIcon className="size-5 shrink-0 text-secondary" />
        <div className="flex flex-col gap-1">
          <h2 className="app-heading">{t("nextTitle")}</h2>
          <p className="app-body text-muted-foreground">
            {t("nextDescription")}
          </p>
        </div>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="app-meta min-w-0 wrap-break-word text-muted-foreground">
          {t("signedInAs", { email: user.email })}
        </p>
        <SignOutButton signOut={signOutAction} />
      </div>
    </div>
  )
}
