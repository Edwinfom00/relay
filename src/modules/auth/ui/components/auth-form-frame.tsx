"use client"

import { AuthStepFrame } from "@/modules/auth/ui/components/auth-step-frame"
import { SocialSignInButtons } from "@/modules/auth/ui/components/social-sign-in-buttons"

type AuthFormFrameProps = React.ComponentProps<typeof AuthStepFrame>

export function AuthFormFrame({ children, ...frame }: AuthFormFrameProps) {
  return (
    <AuthStepFrame {...frame}>
      <SocialSignInButtons />
      {children}
    </AuthStepFrame>
  )
}
