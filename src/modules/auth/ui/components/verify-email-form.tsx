"use client"

import { Fragment } from "react"
import { useTranslations } from "next-intl"
import { Controller } from "react-hook-form"
import { FormMessage } from "@/components/shared/form-message"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { cn } from "@/lib/utils"
import { VERIFICATION_CODE_LENGTH } from "@/modules/auth/constants"
import { useAuthMessage } from "@/modules/auth/hooks/use-auth-message"
import type { useVerifyEmail } from "@/modules/auth/hooks/use-verify-email"
import { AuthFieldError } from "@/modules/auth/ui/components/auth-field-error"
import { SubmitButton } from "@/modules/auth/ui/components/submit-button"

type VerifyEmailFormProps = ReturnType<typeof useVerifyEmail>

const DIGITS_PATTERN = "^\\d+$"

const SLOT_GROUPS = [
  [0, 1, 2],
  [3, 4, 5],
]

function keepDigits(text: string) {
  return text.replace(/\D/g, "")
}

export function VerifyEmailForm({
  form,
  onSubmit,
  isPending,
  formError,
  isVerified,
  dismissError,
}: VerifyEmailFormProps) {
  const t = useTranslations("auth.verifyEmail")
  const translate = useAuthMessage()
  const { errors } = form.formState
  const isInvalid = !!errors.code || !!formError
  const isLocked = isPending || isVerified

  return (
    <form
      noValidate
      method="post"
      onSubmit={onSubmit}
      className="flex flex-col gap-4"
    >
      <FormMessage message={translate(formError)} />
      <Field data-invalid={isInvalid}>
        <FieldLabel htmlFor="verify-email-code">{t("codeLabel")}</FieldLabel>
        <Controller
          control={form.control}
          name="code"
          render={({ field }) => (
            <InputOTP
              {...field}
              onChange={(code) => {
                dismissError()
                field.onChange(code)
              }}
              id="verify-email-code"
              autoFocus
              maxLength={VERIFICATION_CODE_LENGTH}
              pattern={DIGITS_PATTERN}
              pasteTransformer={keepDigits}
              onComplete={() => onSubmit()}
              disabled={isLocked}
              aria-invalid={isInvalid}
              aria-describedby="verify-email-code-error"
              containerClassName="w-full gap-2 sm:gap-3"
            >
              {SLOT_GROUPS.map((slots, groupIndex) => (
                <Fragment key={groupIndex}>
                  {groupIndex > 0 && (
                    <InputOTPSeparator className="text-muted-foreground" />
                  )}
                  <InputOTPGroup className="flex-1 gap-2 rounded-md has-aria-invalid:ring-0">
                    {slots.map((index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        aria-invalid={isInvalid}
                        className={cn(
                          "aspect-square size-auto min-w-0 flex-1 rounded-md border text-2xl font-semibold tabular-nums first:rounded-l-md last:rounded-r-md",
                          field.value[index] && "border-foreground"
                        )}
                      />
                    ))}
                  </InputOTPGroup>
                </Fragment>
              ))}
            </InputOTP>
          )}
        />
        <AuthFieldError
          id="verify-email-code-error"
          message={errors.code?.message}
        />
      </Field>
      <SubmitButton
        isPending={isLocked}
        label={t("submit")}
        pendingLabel={isVerified ? t("opening") : t("pending")}
      />
    </form>
  )
}
