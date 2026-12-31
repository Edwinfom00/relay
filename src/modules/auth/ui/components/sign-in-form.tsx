"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { FormMessage } from "@/components/shared/form-message"
import { PasswordInput } from "@/components/shared/password-input"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { AUTH_ROUTES } from "@/modules/auth/constants"
import { useAuthMessage } from "@/modules/auth/hooks/use-auth-message"
import type { useEnvelopeMascot } from "@/modules/auth/hooks/use-envelope-mascot"
import type { useSignIn } from "@/modules/auth/hooks/use-sign-in"
import { AuthFieldError } from "@/modules/auth/ui/components/auth-field-error"
import { SubmitButton } from "@/modules/auth/ui/components/submit-button"

type SignInFormProps = ReturnType<typeof useSignIn> & {
  mascot: ReturnType<typeof useEnvelopeMascot>
}

export function SignInForm({
  form,
  onSubmit,
  isPending,
  formError,
  mascot,
}: SignInFormProps) {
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
      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors.email} {...mascot.textFieldProps}>
          <FieldLabel htmlFor="sign-in-email">
            {t("shared.emailLabel")}
          </FieldLabel>
          <Input
            id="sign-in-email"
            type="email"
            autoComplete="email"
            placeholder={t("shared.emailPlaceholder")}
            className="h-10 rounded-md"
            aria-invalid={!!errors.email}
            aria-describedby="sign-in-email-error"
            disabled={isPending}
            {...form.register("email")}
          />
          <AuthFieldError
            id="sign-in-email-error"
            message={errors.email?.message}
          />
        </Field>
        <Field data-invalid={!!errors.password} {...mascot.passwordFieldProps}>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="sign-in-password">
              {t("shared.passwordLabel")}
            </FieldLabel>
            <Link
              href={AUTH_ROUTES.forgotPassword}
              className="rounded-sm text-sm text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {t("signIn.forgotPassword")}
            </Link>
          </div>
          <PasswordInput
            id="sign-in-password"
            autoComplete="current-password"
            isVisible={mascot.isPasswordVisible}
            onVisibleChange={mascot.setIsPasswordVisible}
            aria-invalid={!!errors.password}
            aria-describedby="sign-in-password-error"
            disabled={isPending}
            {...form.register("password")}
          />
          <AuthFieldError
            id="sign-in-password-error"
            message={errors.password?.message}
          />
        </Field>
      </FieldGroup>
      <SubmitButton
        isPending={isPending}
        label={t("signIn.submit")}
        pendingLabel={t("signIn.pending")}
      />
    </form>
  )
}
