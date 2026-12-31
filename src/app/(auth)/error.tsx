"use client"

import { AuthErrorState } from "@/modules/auth/ui/components/auth-error-state"

type AuthErrorProps = {
  error: unknown
  retry: () => void
}

export default function AuthError({ retry }: AuthErrorProps) {
  return <AuthErrorState retry={retry} />
}
