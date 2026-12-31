"use client"

import { useTranslations } from "next-intl"
import { PasswordInput } from "@/components/shared/password-input"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  IMAP_PORTS,
  YAHOO_SECURITY_URL,
  type PasswordMailProvider,
} from "@/lib/mail-access"
import type { useConnectMailbox } from "@/modules/shell/hooks/use-connect-mailbox"
import { useShellMessage } from "@/modules/shell/hooks/use-shell-message"

type MailServerFieldsProps = Pick<
  ReturnType<typeof useConnectMailbox>,
  | "form"
  | "domain"
  | "mailAddress"
  | "port"
  | "selectPort"
  | "isPasswordVisible"
  | "setPasswordVisible"
  | "isPending"
> & {
  provider: PasswordMailProvider
}

export function MailServerFields({
  form,
  provider,
  domain,
  mailAddress,
  port,
  selectPort,
  isPasswordVisible,
  setPasswordVisible,
  isPending,
}: MailServerFieldsProps) {
  const t = useTranslations("shell.setup.connect")
  const tAccess = useTranslations("onboarding.permission")
  const translate = useShellMessage()
  const { errors } = form.formState

  return (
    <FieldGroup className="gap-4 rounded-md border p-4 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:slide-in-from-top-2">
      <Field data-invalid={!!errors.password}>
        <FieldLabel htmlFor="mailbox-password">
          {t(`passwordLabel.${provider}`)}
        </FieldLabel>
        <PasswordInput
          id="mailbox-password"
          autoComplete="off"
          aria-invalid={!!errors.password}
          aria-describedby="mailbox-password-hint"
          disabled={isPending}
          isVisible={isPasswordVisible}
          onVisibleChange={setPasswordVisible}
          {...form.register("password")}
        />
        <FieldError
          errors={[{ message: translate(errors.password?.message) }]}
        />
        <p
          id="mailbox-password-hint"
          className="app-meta text-muted-foreground"
        >
          {provider === "yahoo" ? (
            <>
              {tAccess("yahooHint")}{" "}
              <a
                href={YAHOO_SECURITY_URL}
                target="_blank"
                rel="noreferrer"
                className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:text-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {tAccess("yahooLink")}
              </a>
            </>
          ) : (
            tAccess("imapHint")
          )}
        </p>
      </Field>
      {provider === "imap" && (
        <>
          <div className="flex gap-3">
            <Field data-invalid={!!errors.host} className="min-w-0 flex-1">
              <FieldLabel htmlFor="mailbox-host">
                {tAccess("serverLabel")}
              </FieldLabel>
              <Input
                id="mailbox-host"
                inputMode="url"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                className="h-10 rounded-md"
                placeholder={t("serverPlaceholder", {
                  domain: domain || "example.com",
                })}
                aria-invalid={!!errors.host}
                aria-describedby="mailbox-host-hint"
                disabled={isPending}
                {...form.register("host")}
              />
              <FieldError
                errors={[{ message: translate(errors.host?.message) }]}
              />
              <p
                id="mailbox-host-hint"
                className="app-meta text-muted-foreground"
              >
                {t("serverHint")}
              </p>
            </Field>
            <Field className="w-24 shrink-0">
              <FieldLabel htmlFor="mailbox-port">
                {tAccess("portLabel")}
              </FieldLabel>
              <Select
                value={port}
                disabled={isPending}
                onValueChange={(nextPort) => nextPort && selectPort(nextPort)}
              >
                <SelectTrigger
                  id="mailbox-port"
                  className="w-full rounded-md data-[size=default]:h-10"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  alignItemWithTrigger={false}
                  className="min-w-24 rounded-md"
                >
                  {IMAP_PORTS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field data-invalid={!!errors.username}>
            <FieldLabel htmlFor="mailbox-username">
              {tAccess("usernameLabel")}
            </FieldLabel>
            <Input
              id="mailbox-username"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className="h-10 rounded-md"
              placeholder={mailAddress || t("addressPlaceholder")}
              aria-invalid={!!errors.username}
              disabled={isPending}
              {...form.register("username")}
            />
            <FieldError
              errors={[{ message: translate(errors.username?.message) }]}
            />
          </Field>
        </>
      )}
    </FieldGroup>
  )
}
