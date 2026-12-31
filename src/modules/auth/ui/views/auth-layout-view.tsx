import { SplitSurface } from "@/components/shared/split-surface"
import { SignUpDraftProvider } from "@/modules/auth/hooks/use-sign-up-draft"
import { AuthPanel } from "@/modules/auth/ui/components/auth-panel"
import { SignInShowcase } from "@/modules/auth/ui/components/sign-in-showcase"
import { SignUpShowcase } from "@/modules/auth/ui/components/sign-up-showcase"

type AuthLayoutViewProps = {
  children: React.ReactNode
}

export function AuthLayoutView({ children }: AuthLayoutViewProps) {
  return (
    <SignUpDraftProvider>
      <SplitSurface
        panel={
          <AuthPanel signIn={<SignInShowcase />} signUp={<SignUpShowcase />} />
        }
      >
        {children}
      </SplitSurface>
    </SignUpDraftProvider>
  )
}
