"use client"

import { useTranslations } from "next-intl"
import { useWatch } from "react-hook-form"
import { FormMessage } from "@/components/shared/form-message"
import { PasswordInput } from "@/components/shared/password-input"
import { PasswordStrength } from "@/components/shared/password-strength"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { AUTH_MESSAGE_VALUES } from "@/modules/auth/constants"
import { useAuthMessage } from "@/modules/auth/hooks/use-auth-message"
import type { useEnvelopeMascot } from "@/modules/auth/hooks/use-envelope-mascot"
import type { useResetPassword } from "@/modules/auth/hooks/use-reset-password"
import { AuthFieldError } from "@/modules/auth/ui/components/auth-field-error"
import { SubmitButton } from "@/modules/auth/ui/components/submit-button"

type ResetPasswordFormProps = ReturnType<typeof useResetPassword> & {
  mascot: ReturnType<typeof useEnvelopeMascot>
}

export function ResetPasswordForm({
  form,
  onSubmit,
  isPending,
  formError,
  mascot,
}: ResetPasswordFormProps) {
  const t = useTranslations("auth")
  const translate = useAuthMessage()
  const { errors } = form.formState
  const password = useWatch({ control: form.control, name: "password" })

  return (
    <form
      noValidate
      method="post"
      onSubmit={onSubmit}
      className="flex flex-col gap-4"
    >
      <FormMessage message={translate(formError)} />
      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors.password} {...mascot.passwordFieldProps}>
          <FieldLabel htmlFor="reset-password-new">
            {t("resetPassword.passwordLabel")}
          </FieldLabel>
          <PasswordInput
            id="reset-password-new"
            autoComplete="new-password"
            isVisible={mascot.isPasswordVisible}
            onVisibleChange={mascot.setIsPasswordVisible}
            aria-invalid={!!errors.password}
            aria-describedby="reset-password-new-hint reset-password-new-error"
            disabled={isPending}
            {...form.register("password", { deps: ["confirmation"] })}
          />
          <PasswordStrength password={password} />
          {!errors.password && (
            <FieldDescription id="reset-password-new-hint">
              {t("signUp.passwordHint", AUTH_MESSAGE_VALUES)}
            </FieldDescription>
          )}
          <AuthFieldError
            id="reset-password-new-error"
            message={errors.password?.message}
          />
        </Field>
        <Field
          data-invalid={!!errors.confirmation}
          {...mascot.passwordFieldProps}
        >
          <FieldLabel htmlFor="reset-password-confirmation">
            {t("resetPassword.confirmationLabel")}
          </FieldLabel>
          <PasswordInput
            id="reset-password-confirmation"
            autoComplete="new-password"
            isVisible={mascot.isPasswordVisible}
            onVisibleChange={mascot.setIsPasswordVisible}
            aria-invalid={!!errors.confirmation}
            aria-describedby="reset-password-confirmation-error"
            disabled={isPending}
            {...form.register("confirmation")}
          />
          <AuthFieldError
            id="reset-password-confirmation-error"
            message={errors.confirmation?.message}
          />
        </Field>
      </FieldGroup>
      <SubmitButton
        isPending={isPending}
        label={t("resetPassword.submit")}
        pendingLabel={t("resetPassword.pending")}
      />
    </form>
  )
}
