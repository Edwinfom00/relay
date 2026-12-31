import { useTranslations } from "next-intl"
import { AUTH_ROUTES } from "@/modules/auth/constants"
import { AuthFooterLink } from "@/modules/auth/ui/components/auth-footer-link"
import { AuthLinkButton } from "@/modules/auth/ui/components/auth-link-button"
import { AuthStepFrame } from "@/modules/auth/ui/components/auth-step-frame"

export function ResetLinkExpired() {
  const t = useTranslations("auth")

  return (
    <AuthStepFrame
      title={t("resetPassword.expiredTitle")}
      description={t("resetPassword.expiredDescription")}
      mood="worried"
      footer={
        <AuthFooterLink
          prompt={t("forgotPassword.footerPrompt")}
          action={t("forgotPassword.footerAction")}
          href={AUTH_ROUTES.signIn}
        />
      }
    >
      <AuthLinkButton href={AUTH_ROUTES.forgotPassword}>
        {t("resetPassword.expiredAction")}
      </AuthLinkButton>
    </AuthStepFrame>
  )
}
