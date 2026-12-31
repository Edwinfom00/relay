"use client"

import { FieldError } from "@/components/ui/field"
import { useAuthMessage } from "@/modules/auth/hooks/use-auth-message"

type AuthFieldErrorProps = {
  id: string
  message?: string
}

export function AuthFieldError({ id, message }: AuthFieldErrorProps) {
  const translate = useAuthMessage()
  return <FieldError id={id} errors={[{ message: translate(message) }]} />
}
