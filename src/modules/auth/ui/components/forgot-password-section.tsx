"use client"

import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"
import { AUTH_ROUTES } from "@/modules/auth/constants"
import { useAuthMessage } from "@/modules/auth/hooks/use-auth-message"
import { usePublishAuthScene } from "@/modules/auth/hooks/use-auth-scene"
import { useEnvelopeMascot } from "@/modules/auth/hooks/use-envelope-mascot"
import { useForgotPassword } from "@/modules/auth/hooks/use-forgot-password"
import { AuthFooterLink } from "@/modules/auth/ui/components/auth-footer-link"
import { AuthStepFrame } from "@/modules/auth/ui/components/auth-step-frame"
import { AuthTextButton } from "@/modules/auth/ui/components/auth-text-button"
import { ForgotPasswordForm } from "@/modules/auth/ui/components/forgot-password-form"

export function ForgotPasswordSection() {
  const t = useTranslations("auth.forgotPassword")
  const translate = useAuthMessage()
  const recovery = useForgotPassword()
  const mascot = useEnvelopeMascot({
    isPending: recovery.isPending,
    hasError: !!recovery.formError,
  })
  const email = useWatch({ control: recovery.form.control, name: "email" })

  usePublishAuthScene({ address: email, isComplete: !!recovery.sentTo })

  const footer = (
    <AuthFooterLink
      prompt={t("footerPrompt")}
      action={t("footerAction")}
      href={AUTH_ROUTES.signIn}
    />
  )

  if (recovery.sentTo) {
    return (
      <AuthStepFrame
        key="sent"
        title={t("sentTitle")}
        description={t.rich("sentDescription", {
          email: recovery.sentTo,
          strong: (chunks) => (
            <span className="font-medium text-foreground">{chunks}</span>
          ),
        })}
        mood="sending"
        notice={translate(recovery.formError)}
        footer={footer}
      >
        <p className="text-sm text-muted-foreground">{t("sentHint")}</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AuthTextButton
            disabled={recovery.isPending || recovery.secondsLeft > 0}
            onClick={() => recovery.onSubmit()}
            className="tabular-nums"
          >
            {recovery.secondsLeft > 0
              ? t("resendIn", { seconds: recovery.secondsLeft })
              : t("resend")}
          </AuthTextButton>
          <AuthTextButton
            disabled={recovery.isPending}
            onClick={recovery.editEmail}
          >
            {t("changeEmail")}
          </AuthTextButton>
        </div>
      </AuthStepFrame>
    )
  }

  return (
    <AuthStepFrame
      key="request"
      title={t("title")}
      description={t("description")}
      mood={mascot.mood}
      gaze={mascot.gaze}
      footer={footer}
    >
      <ForgotPasswordForm {...recovery} mascot={mascot} />
    </AuthStepFrame>
  )
}
