"use client"

import { useTranslations } from "next-intl"
import { AUTH_ROUTES } from "@/modules/auth/constants"
import { useEnvelopeMascot } from "@/modules/auth/hooks/use-envelope-mascot"
import { useSignIn } from "@/modules/auth/hooks/use-sign-in"
import { AuthFooterLink } from "@/modules/auth/ui/components/auth-footer-link"
import { AuthFormFrame } from "@/modules/auth/ui/components/auth-form-frame"
import { SignInForm } from "@/modules/auth/ui/components/sign-in-form"

type SignInSectionProps = {
  notice?: string
}

export function SignInSection({ notice }: SignInSectionProps) {
  const t = useTranslations("auth.signIn")
  const signIn = useSignIn()
  const mascot = useEnvelopeMascot({
    isPending: signIn.isPending,
    hasError: !!signIn.formError,
  })

  return (
    <AuthFormFrame
      title={t("title")}
      description={t("description")}
      mood={mascot.mood}
      gaze={mascot.gaze}
      notice={notice}
      footer={
        <AuthFooterLink
          prompt={t("footerPrompt")}
          action={t("footerAction")}
          href={AUTH_ROUTES.signUp}
        />
      }
    >
      <SignInForm {...signIn} mascot={mascot} />
    </AuthFormFrame>
  )
}
