"use client"

import { usePathname } from "next/navigation"
import { AUTH_ROUTES } from "@/modules/auth/constants"

type AuthPanelProps = {
  signIn: React.ReactNode
  signUp: React.ReactNode
}

export function AuthPanel({ signIn, signUp }: AuthPanelProps) {
  const pathname = usePathname()
  return pathname === AUTH_ROUTES.signUp ? signUp : signIn
}
