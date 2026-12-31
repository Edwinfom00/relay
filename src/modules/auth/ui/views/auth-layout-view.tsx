import { SplitSurface } from "@/components/shared/split-surface"
import { AuthSceneProvider } from "@/modules/auth/hooks/use-auth-scene"
import { SignUpDraftProvider } from "@/modules/auth/hooks/use-sign-up-draft"
import { AuthPanel } from "@/modules/auth/ui/components/auth-panel"
import { ForgotPasswordShowcase } from "@/modules/auth/ui/components/forgot-password-showcase"
import { ResetPasswordShowcase } from "@/modules/auth/ui/components/reset-password-showcase"
import { SignInShowcase } from "@/modules/auth/ui/components/sign-in-showcase"
import { SignUpShowcase } from "@/modules/auth/ui/components/sign-up-showcase"
import { VerifyEmailShowcase } from "@/modules/auth/ui/components/verify-email-showcase"

type AuthLayoutViewProps = {
  children: React.ReactNode
}

export function AuthLayoutView({ children }: AuthLayoutViewProps) {
  return (
    <SignUpDraftProvider>
      <AuthSceneProvider>
        <SplitSurface
          panel={
            <AuthPanel
              signIn={<SignInShowcase />}
              signUp={<SignUpShowcase />}
              verifyEmail={<VerifyEmailShowcase />}
              forgotPassword={<ForgotPasswordShowcase />}
              resetPassword={<ResetPasswordShowcase />}
            />
          }
        >
          {children}
        </SplitSurface>
      </AuthSceneProvider>
    </SignUpDraftProvider>
  )
}
