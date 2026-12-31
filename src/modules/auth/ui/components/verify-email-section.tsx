"use client"

import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"
import type { MascotMood } from "@/components/shared/envelope-mascot"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { usePublishAuthScene } from "@/modules/auth/hooks/use-auth-scene"
import { useChangeSignUpEmail } from "@/modules/auth/hooks/use-change-sign-up-email"
import { useSendVerificationCode } from "@/modules/auth/hooks/use-send-verification-code"
import { useVerifyEmail } from "@/modules/auth/hooks/use-verify-email"
import { AuthStepFrame } from "@/modules/auth/ui/components/auth-step-frame"
import { AuthTextButton } from "@/modules/auth/ui/components/auth-text-button"
import { VerifyEmailForm } from "@/modules/auth/ui/components/verify-email-form"

type VerifyEmailSectionProps = {
  maskedEmail: string
  hasActiveCode: boolean
}

function resolveMood(verification: ReturnType<typeof useVerifyEmail>) {
  if (verification.isPending || verification.isVerified) return "sending"
  return verification.formError ? "worried" : "watching"
}

export function VerifyEmailSection({
  maskedEmail,
  hasActiveCode,
}: VerifyEmailSectionProps) {
  const t = useTranslations("auth.verifyEmail")
  const verification = useVerifyEmail()
  const delivery = useSendVerificationCode({
    hasActiveCode,
    onSent: verification.clearCode,
  })
  const { changeEmail, isPending: isChangingEmail } = useChangeSignUpEmail()
  const code = useWatch({ control: verification.form.control, name: "code" })
  const mood: MascotMood = resolveMood(verification)

  usePublishAuthScene({
    address: maskedEmail,
    code,
    isComplete: verification.isVerified,
  })

  const emphasizedEmail = (chunks: React.ReactNode) => (
    <span className="font-medium text-foreground">{chunks}</span>
  )

  if (!delivery.hasCode) {
    return (
      <AuthStepFrame
        title={t("title")}
        description={t.rich("requestDescription", {
          email: maskedEmail,
          strong: emphasizedEmail,
        })}
        mood="idle"
        footer={
          <AuthTextButton disabled={isChangingEmail} onClick={changeEmail}>
            {t("changeEmail")}
          </AuthTextButton>
        }
      >
        <Button
          variant="secondary"
          className="h-10 w-full rounded-md"
          disabled={delivery.isPending}
          onClick={delivery.sendCode}
        >
          {delivery.isPending && <Spinner data-icon="inline-start" />}
          {delivery.isPending ? t("sending") : t("send")}
        </Button>
      </AuthStepFrame>
    )
  }

  return (
    <AuthStepFrame
      title={verification.isVerified ? t("verifiedTitle") : t("title")}
      description={
        verification.isVerified
          ? t("verifiedDescription")
          : t.rich("description", { email: maskedEmail, strong: emphasizedEmail })
      }
      mood={mood}
      footer={
        !verification.isVerified && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <AuthTextButton
              disabled={delivery.isPending || delivery.secondsLeft > 0}
              onClick={delivery.sendCode}
              className="tabular-nums"
            >
              {delivery.secondsLeft > 0
                ? t("resendIn", { seconds: delivery.secondsLeft })
                : t("resend")}
            </AuthTextButton>
            <AuthTextButton disabled={isChangingEmail} onClick={changeEmail}>
              {t("changeEmail")}
            </AuthTextButton>
          </div>
        )
      }
    >
      <VerifyEmailForm {...verification} />
    </AuthStepFrame>
  )
}
