"use client"

import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"
import { AUTH_ROUTES } from "@/modules/auth/constants"
import { KEY_NOTCH_DEPTHS } from "@/modules/auth/constants/scenes"
import { usePublishAuthScene } from "@/modules/auth/hooks/use-auth-scene"
import { useEnvelopeMascot } from "@/modules/auth/hooks/use-envelope-mascot"
import { useResetPassword } from "@/modules/auth/hooks/use-reset-password"
import { AuthLinkButton } from "@/modules/auth/ui/components/auth-link-button"
import { AuthStepFrame } from "@/modules/auth/ui/components/auth-step-frame"
import { ResetLinkExpired } from "@/modules/auth/ui/components/reset-link-expired"
import { ResetPasswordForm } from "@/modules/auth/ui/components/reset-password-form"

type ResetPasswordSectionProps = {
  token: string
}

export function ResetPasswordSection({ token }: ResetPasswordSectionProps) {
  const t = useTranslations("auth.resetPassword")
  const reset = useResetPassword(token)
  const mascot = useEnvelopeMascot({
    isPending: reset.isPending,
    hasError: !!reset.formError,
  })
  const password = useWatch({ control: reset.form.control, name: "password" })

  usePublishAuthScene({
    notchCount: reset.isSaved ? KEY_NOTCH_DEPTHS.length : password.length,
    isComplete: reset.isSaved,
  })

  if (reset.isLinkInvalid) return <ResetLinkExpired />

  if (reset.isSaved) {
    return (
      <AuthStepFrame
        key="saved"
        title={t("savedTitle")}
        description={t("savedDescription")}
        mood="idle"
      >
        <AuthLinkButton href={AUTH_ROUTES.signIn}>
          {t("savedAction")}
        </AuthLinkButton>
      </AuthStepFrame>
    )
  }

  return (
    <AuthStepFrame
      key="form"
      title={t("title")}
      description={t("description")}
      mood={mascot.mood}
      gaze={mascot.gaze}
    >
      <ResetPasswordForm {...reset} mascot={mascot} />
    </AuthStepFrame>
  )
}
