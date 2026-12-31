"use client"

import { useTranslations } from "next-intl"
import { Controller } from "react-hook-form"
import { ComposerForm } from "@/components/shared/composer-form"
import { FormMessage } from "@/components/shared/form-message"
import { InvitationCodeInput } from "@/components/shared/invitation-code-input"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import type { useJoinWorkspace } from "@/modules/shell/hooks/use-join-workspace"
import { useShellMessage } from "@/modules/shell/hooks/use-shell-message"

type JoinWorkspaceFormProps = ReturnType<typeof useJoinWorkspace> & {
  email: string
}

export const INVITATION_CODE_ID = "join-workspace-code"

export function JoinWorkspaceForm({
  form,
  changeCode,
  onSubmit,
  isPending,
  formError,
  email,
}: JoinWorkspaceFormProps) {
  const t = useTranslations("shell.setup")
  const translate = useShellMessage()
  const { errors } = form.formState

  return (
    <ComposerForm
      onSubmit={onSubmit}
      isPending={isPending}
      cancelLabel={t("cancel")}
      submitLabel={t("join.submit")}
      pendingLabel={t("join.pending")}
    >
      <FormMessage message={translate(formError)} />
      <Field data-invalid={!!errors.invitationCode} className="gap-4">
        <div className="flex flex-col gap-1">
          <FieldLabel
            htmlFor={INVITATION_CODE_ID}
            className="text-lg font-semibold tracking-tight"
          >
            {t("join.codeLabel")}
          </FieldLabel>
          <p
            id="join-workspace-hint"
            className="app-body wrap-anywhere text-muted-foreground"
          >
            {t("join.hint", { email })}
          </p>
        </div>
        <Controller
          control={form.control}
          name="invitationCode"
          render={({ field }) => (
            <div className="flex justify-center py-2">
              <InvitationCodeInput
                id={INVITATION_CODE_ID}
                ref={field.ref}
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={changeCode}
                onComplete={() => onSubmit()}
                aria-invalid={!!errors.invitationCode}
                aria-describedby="join-workspace-hint"
                isPending={isPending}
              />
            </div>
          )}
        />
        <FieldError
          className="text-center"
          errors={[{ message: translate(errors.invitationCode?.message) }]}
        />
      </Field>
    </ComposerForm>
  )
}
