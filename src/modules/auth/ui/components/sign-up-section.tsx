"use client"

import { useTranslations } from "next-intl"
import { AUTH_ROUTES } from "@/modules/auth/constants"
import { useEnvelopeMascot } from "@/modules/auth/hooks/use-envelope-mascot"
import { useSignUp } from "@/modules/auth/hooks/use-sign-up"
import { useSignUpDraft } from "@/modules/auth/hooks/use-sign-up-draft"
import { AuthFooterLink } from "@/modules/auth/ui/components/auth-footer-link"
import { AuthFormFrame } from "@/modules/auth/ui/components/auth-form-frame"
import { SignUpForm } from "@/modules/auth/ui/components/sign-up-form"

export function SignUpSection() {
  const t = useTranslations("auth.signUp")
  const { draft, readDraftInput } = useSignUpDraft()
  const signUp = useSignUp(draft)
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
      <div onInput={readDraftInput}>
        <SignUpForm {...signUp} mascot={mascot} />
      </div>
    </AuthFormFrame>
  )
}
