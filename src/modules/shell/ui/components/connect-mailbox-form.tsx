"use client"

import { AtSignIcon, HistoryIcon, LockKeyholeIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { ComposerForm } from "@/components/shared/composer-form"
import { ComposerInput } from "@/components/shared/composer-input"
import { ComposerPicker } from "@/components/shared/composer-picker"
import { FormMessage } from "@/components/shared/form-message"
import {
  MAIL_PROVIDERS,
  MailProviderIcon,
  type MailProvider,
} from "@/components/shared/mail-provider-icon"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { isPasswordProvider } from "@/lib/mail-access"
import { MAIL_RANGES } from "@/modules/shell/constants"
import type { useConnectMailbox } from "@/modules/shell/hooks/use-connect-mailbox"
import { useShellMessage } from "@/modules/shell/hooks/use-shell-message"
import { MailServerFields } from "./mail-server-fields"
import { ProviderHint } from "./provider-hint"

type ConnectMailboxFormProps = ReturnType<typeof useConnectMailbox> & {
  copiedProviders: MailProvider[]
  issueMessage?: string
}

export const MAILBOX_ADDRESS_ID = "mailbox-address"

export function ConnectMailboxForm({
  copiedProviders,
  issueMessage,
  ...mailbox
}: ConnectMailboxFormProps) {
  const t = useTranslations("shell.setup")
  const tApprove = useTranslations("onboarding.permission.approve")
  const providerName = useTranslations("common.mailProviders")
  const translate = useShellMessage()
  const { form, provider, importsOlderMail, isPending } = mailbox
  const { errors } = form.formState
  const needsPassword = isPasswordProvider(provider)

  function readSubmitLabel() {
    if (provider === "gmail" || provider === "outlook") {
      return tApprove(provider)
    }
    return t("connect.submit")
  }

  return (
    <ComposerForm
      onSubmit={mailbox.onSubmit}
      isPending={isPending}
      cancelLabel={t("cancel")}
      submitLabel={readSubmitLabel()}
      pendingLabel={t("connect.pending")}
      pills={
        <>
          <ComposerPicker
            label={t("connect.providerLabel")}
            placeholder={t("connect.providerLabel")}
            placeholderIcon={<AtSignIcon aria-hidden="true" />}
            options={MAIL_PROVIDERS.map((option) => ({
              value: option,
              label: providerName(option),
              icon: <MailProviderIcon provider={option} />,
            }))}
            selected={provider}
            disabled={isPending}
            isInvalid={!!errors.mailProvider}
            onSelect={mailbox.pickProvider}
          />
          <ComposerPicker
            label={t("connect.rangeLabel")}
            placeholder={t("connect.rangeLabel")}
            options={MAIL_RANGES.map((range) => ({
              value: range,
              label: t(`connect.ranges.${range}.label`),
              description: t(`connect.ranges.${range}.description`),
              icon: <HistoryIcon aria-hidden="true" />,
            }))}
            selected={importsOlderMail ? "everything" : "recent"}
            disabled={isPending}
            onSelect={(range) => mailbox.setOlderMail(range === "everything")}
          />
          <FieldError
            className="w-full"
            errors={[{ message: translate(errors.mailProvider?.message) }]}
          />
        </>
      }
      details={
        needsPassword && <MailServerFields {...mailbox} provider={provider} />
      }
      footnote={
        <>
          <LockKeyholeIcon aria-hidden="true" className="size-3.5 shrink-0" />
          {needsPassword ? t("connect.sealed") : t("connect.readOnly")}
        </>
      }
    >
      <FormMessage message={translate(mailbox.formError) ?? issueMessage} />
      <FieldGroup className="gap-1">
        <Field data-invalid={!!errors.mailAddress} className="gap-1">
          <FieldLabel htmlFor={MAILBOX_ADDRESS_ID} className="sr-only">
            {t("connect.addressLabel")}
          </FieldLabel>
          <ComposerInput
            isTitle
            id={MAILBOX_ADDRESS_ID}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={t("connect.addressPlaceholder")}
            aria-invalid={!!errors.mailAddress}
            aria-describedby="mailbox-provider-hint"
            disabled={isPending}
            {...form.register("mailAddress")}
          />
          <FieldError
            errors={[{ message: translate(errors.mailAddress?.message) }]}
          />
        </Field>
        <Field data-invalid={!!errors.name} className="gap-1">
          <FieldLabel htmlFor="mailbox-name" className="sr-only">
            {t("connect.nameLabel")}
          </FieldLabel>
          <ComposerInput
            id="mailbox-name"
            placeholder={t("connect.namePlaceholder")}
            aria-invalid={!!errors.name}
            disabled={isPending}
            {...form.register("name")}
          />
          <FieldError errors={[{ message: translate(errors.name?.message) }]} />
        </Field>
      </FieldGroup>
      <p
        id="mailbox-provider-hint"
        aria-live="polite"
        className="app-meta wrap-anywhere text-muted-foreground"
      >
        <ProviderHint
          domain={mailbox.domain}
          provider={provider}
          recognition={mailbox.recognition}
          canCopy={!!provider && copiedProviders.includes(provider)}
        />
      </p>
    </ComposerForm>
  )
}
