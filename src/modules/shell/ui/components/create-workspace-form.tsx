"use client"

import { useTranslations } from "next-intl"
import { ComposerForm } from "@/components/shared/composer-form"
import { ComposerInput } from "@/components/shared/composer-input"
import { FormMessage } from "@/components/shared/form-message"
import { WorkspaceAvatar } from "@/components/shared/workspace-avatar"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import type { useCreateWorkspace } from "@/modules/shell/hooks/use-create-workspace"
import { useShellMessage } from "@/modules/shell/hooks/use-shell-message"
import { AddressStatus } from "./address-status"
import { StampPicker } from "./stamp-picker"

export const WORKSPACE_NAME_ID = "new-workspace-name"

export function CreateWorkspaceForm({
  form,
  name,
  address,
  logo,
  connectsMailbox,
  availability,
  changeName,
  changeAddress,
  selectLogo,
  setConnectsMailbox,
  onSubmit,
  isPending,
  formError,
}: ReturnType<typeof useCreateWorkspace>) {
  const t = useTranslations("shell.setup")
  const translate = useShellMessage()
  const { errors } = form.formState

  return (
    <ComposerForm
      onSubmit={onSubmit}
      isPending={isPending}
      cancelLabel={t("cancel")}
      submitLabel={t("create.submit")}
      pendingLabel={t("create.pending")}
      pills={
        <StampPicker
          name={name}
          nameSeed={address}
          logo={logo}
          disabled={isPending}
          onSelect={selectLogo}
        />
      }
      footnote={
        <>
          <Switch
            id="new-workspace-connects"
            size="sm"
            checked={connectsMailbox}
            disabled={isPending}
            onCheckedChange={setConnectsMailbox}
          />
          <Label
            htmlFor="new-workspace-connects"
            className="app-meta text-muted-foreground"
          >
            {t("create.connectNext")}
          </Label>
        </>
      }
    >
      <FormMessage message={translate(formError)} />
      <div className="flex items-start gap-4">
        <div key={logo} className="motion-safe:animate-stamp-press">
          <WorkspaceAvatar
            name={name}
            logo={logo}
            className="size-16 -rotate-3 sm:size-20"
          />
        </div>
        <FieldGroup className="min-w-0 flex-1 gap-1">
          <Field data-invalid={!!errors.name} className="gap-1">
            <FieldLabel htmlFor={WORKSPACE_NAME_ID} className="sr-only">
              {t("create.nameLabel")}
            </FieldLabel>
            <ComposerInput
              isTitle
              id={WORKSPACE_NAME_ID}
              placeholder={t("create.namePlaceholder")}
              aria-invalid={!!errors.name}
              disabled={isPending}
              {...form.register("name", {
                onChange: (event) => changeName(event.target.value),
              })}
            />
            <FieldError errors={[{ message: translate(errors.name?.message) }]} />
          </Field>
          <Field data-invalid={!!errors.address} className="gap-1">
            <div className="flex items-center gap-1.5">
              <FieldLabel
                htmlFor="new-workspace-address"
                className="app-body shrink-0 text-muted-foreground"
              >
                {t("create.addressLabel")}
              </FieldLabel>
              <ComposerInput
                id="new-workspace-address"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={t("create.addressPlaceholder")}
                aria-invalid={!!errors.address}
                aria-describedby="new-workspace-address-status"
                disabled={isPending}
                {...form.register("address", {
                  onChange: (event) => changeAddress(event.target.value),
                })}
              />
            </div>
            {errors.address ? (
              <FieldError
                errors={[{ message: translate(errors.address.message) }]}
              />
            ) : (
              <p
                id="new-workspace-address-status"
                aria-live="polite"
                className="app-meta wrap-anywhere text-muted-foreground"
              >
                <AddressStatus
                  address={address}
                  availability={availability}
                  changeAddress={changeAddress}
                />
              </p>
            )}
          </Field>
        </FieldGroup>
      </div>
    </ComposerForm>
  )
}
