"use client"

import { useTranslations } from "next-intl"
import { AUTH_ROUTES } from "@/modules/auth/constants"
import { useEnvelopeMascot } from "@/modules/auth/hooks/use-envelope-mascot"
import { useSignUp } from "@/modules/auth/hooks/use-sign-up"
import { AuthFooterLink } from "@/modules/auth/ui/components/auth-footer-link"
import { AuthFormFrame } from "@/modules/auth/ui/components/auth-form-frame"
import { SignUpForm } from "@/modules/auth/ui/components/sign-up-form"

export function SignUpSection() {
  const t = useTranslations("auth.signUp")
  const signUp = useSignUp()
  const mascot = useEnvelopeMascot({
    isPending: signUp.isPending,
    hasError: !!signUp.formError,
  })

  return (
    <AuthFormFrame
      title={t("title")}
      description={t("description")}
      mood={mascot.mood}
      gaze={mascot.gaze}
      footer={
        <AuthFooterLink
          prompt={t("footerPrompt")}
          action={t("footerAction")}
          href={AUTH_ROUTES.signIn}
        />
      }
    >
      <SignUpForm {...signUp} mascot={mascot} />
    </AuthFormFrame>
  )
}
