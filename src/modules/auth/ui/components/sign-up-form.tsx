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
import { Input } from "@/components/ui/input"
import { AUTH_MESSAGE_VALUES } from "@/modules/auth/constants"
import { useAuthMessage } from "@/modules/auth/hooks/use-auth-message"
import type { useEnvelopeMascot } from "@/modules/auth/hooks/use-envelope-mascot"
import type { useSignUp } from "@/modules/auth/hooks/use-sign-up"
import { AuthFieldError } from "@/modules/auth/ui/components/auth-field-error"
import { SubmitButton } from "@/modules/auth/ui/components/submit-button"

type SignUpFormProps = ReturnType<typeof useSignUp> & {
  mascot: ReturnType<typeof useEnvelopeMascot>
}

export function SignUpForm({
  form,
  onSubmit,
  isPending,
  formError,
  mascot,
}: SignUpFormProps) {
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
        <Field data-invalid={!!errors.name} {...mascot.textFieldProps}>
          <FieldLabel htmlFor="sign-up-name">
            {t("shared.nameLabel")}
          </FieldLabel>
          <Input
            id="sign-up-name"
            autoComplete="name"
            placeholder={t("shared.namePlaceholder")}
            className="h-10 rounded-md"
            aria-invalid={!!errors.name}
            aria-describedby="sign-up-name-error"
            disabled={isPending}
            {...form.register("name")}
          />
          <AuthFieldError
            id="sign-up-name-error"
            message={errors.name?.message}
          />
        </Field>
        <Field data-invalid={!!errors.email} {...mascot.textFieldProps}>
          <FieldLabel htmlFor="sign-up-email">
            {t("shared.emailLabel")}
          </FieldLabel>
          <Input
            id="sign-up-email"
            type="email"
            autoComplete="email"
            placeholder={t("shared.emailPlaceholder")}
            className="h-10 rounded-md"
            aria-invalid={!!errors.email}
            aria-describedby="sign-up-email-error"
            disabled={isPending}
            {...form.register("email")}
          />
          <AuthFieldError
            id="sign-up-email-error"
            message={errors.email?.message}
          />
        </Field>
        <Field data-invalid={!!errors.password} {...mascot.passwordFieldProps}>
          <FieldLabel htmlFor="sign-up-password">
            {t("shared.passwordLabel")}
          </FieldLabel>
          <PasswordInput
            id="sign-up-password"
            autoComplete="new-password"
            isVisible={mascot.isPasswordVisible}
            onVisibleChange={mascot.setIsPasswordVisible}
            aria-invalid={!!errors.password}
            aria-describedby="sign-up-password-hint sign-up-password-error"
            disabled={isPending}
            {...form.register("password")}
          />
          <PasswordStrength password={password} />
          {!errors.password && (
            <FieldDescription id="sign-up-password-hint">
              {t("signUp.passwordHint", AUTH_MESSAGE_VALUES)}
            </FieldDescription>
          )}
          <AuthFieldError
            id="sign-up-password-error"
            message={errors.password?.message}
          />
        </Field>
      </FieldGroup>
      <SubmitButton
        isPending={isPending}
        label={t("signUp.submit")}
        pendingLabel={t("signUp.pending")}
      />
    </form>
  )
}
