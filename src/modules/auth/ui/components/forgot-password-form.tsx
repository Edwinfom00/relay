"use client"

import { useTranslations } from "next-intl"
import { FormMessage } from "@/components/shared/form-message"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAuthMessage } from "@/modules/auth/hooks/use-auth-message"
import type { useEnvelopeMascot } from "@/modules/auth/hooks/use-envelope-mascot"
import type { useForgotPassword } from "@/modules/auth/hooks/use-forgot-password"
import { AuthFieldError } from "@/modules/auth/ui/components/auth-field-error"
import { SubmitButton } from "@/modules/auth/ui/components/submit-button"

type ForgotPasswordFormProps = ReturnType<typeof useForgotPassword> & {
  mascot: ReturnType<typeof useEnvelopeMascot>
}

export function ForgotPasswordForm({
  form,
  onSubmit,
  isPending,
  formError,
  mascot,
}: ForgotPasswordFormProps) {
  const t = useTranslations("auth")
  const translate = useAuthMessage()
  const { errors } = form.formState

  return (
    <form
      noValidate
      method="post"
      onSubmit={onSubmit}
      className="flex flex-col gap-4"
    >
      <FormMessage message={translate(formError)} />
      <Field data-invalid={!!errors.email} {...mascot.textFieldProps}>
        <FieldLabel htmlFor="forgot-password-email">
          {t("shared.emailLabel")}
        </FieldLabel>
        <Input
          id="forgot-password-email"
          type="email"
          autoComplete="email"
          placeholder={t("shared.emailPlaceholder")}
          className="h-10 rounded-md"
          aria-invalid={!!errors.email}
          aria-describedby="forgot-password-email-error"
          disabled={isPending}
          {...form.register("email")}
        />
        <AuthFieldError
          id="forgot-password-email-error"
          message={errors.email?.message}
        />
      </Field>
      <SubmitButton
        isPending={isPending}
        label={t("forgotPassword.submit")}
        pendingLabel={t("forgotPassword.pending")}
      />
    </form>
  )
}
