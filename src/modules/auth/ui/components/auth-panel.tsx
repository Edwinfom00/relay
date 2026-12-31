"use client"

import { usePathname } from "next/navigation"
import { AUTH_ROUTES } from "@/modules/auth/constants"

type AuthPanelProps = {
  signIn: React.ReactNode
  signUp: React.ReactNode
  verifyEmail: React.ReactNode
  forgotPassword: React.ReactNode
  resetPassword: React.ReactNode
}

export function AuthPanel({ signIn, ...panels }: AuthPanelProps) {
  const pathname = usePathname()
  const panelsByPath: Record<string, React.ReactNode> = {
    [AUTH_ROUTES.signUp]: panels.signUp,
    [AUTH_ROUTES.verifyEmail]: panels.verifyEmail,
    [AUTH_ROUTES.forgotPassword]: panels.forgotPassword,
    [AUTH_ROUTES.resetPassword]: panels.resetPassword,
  }
  return panelsByPath[pathname] ?? signIn
}
