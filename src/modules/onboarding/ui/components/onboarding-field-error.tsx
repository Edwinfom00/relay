"use client"

import { FieldError } from "@/components/ui/field"
import { useOnboardingMessage } from "@/modules/onboarding/hooks/use-onboarding-message"

type OnboardingFieldErrorProps = {
  id: string
  message?: string
}

export function OnboardingFieldError({
  id,
  message,
}: OnboardingFieldErrorProps) {
  const translate = useOnboardingMessage()
  return (
    <FieldError
      id={id}
      className="text-center"
      errors={[{ message: translate(message) }]}
    />
  )
}
