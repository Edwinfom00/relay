import { useTranslations } from "next-intl"
import type { PasswordMailProvider } from "@/modules/onboarding/constants/mail-access"
import type { useConnectMailServer } from "@/modules/onboarding/hooks/use-connect-mail-server"
import { useOnboardingMessage } from "@/modules/onboarding/hooks/use-onboarding-message"
import { AccessActions } from "@/modules/onboarding/ui/components/access-actions"
import { MailServerDetails } from "@/modules/onboarding/ui/components/mail-server-details"
import { OnboardingFieldError } from "@/modules/onboarding/ui/components/onboarding-field-error"
import { PasswordHint } from "@/modules/onboarding/ui/components/password-hint"
import { SentenceLine } from "@/modules/onboarding/ui/components/sentence-line"
import { SentenceNameInput } from "@/modules/onboarding/ui/components/sentence-name-input"
import { SentencePasswordInput } from "@/modules/onboarding/ui/components/sentence-password-input"

type MailServerFormProps = ReturnType<typeof useConnectMailServer> & {
  address: string
  provider: PasswordMailProvider
}

export function MailServerForm({
  address,
  provider,
  ...connection
}: MailServerFormProps) {
  const t = useTranslations("onboarding.permission")
  const translate = useOnboardingMessage()
  const { form, host, password, isPending } = connection
  const { errors } = form.formState

  return (
    <form
      noValidate
      method="post"
      onSubmit={connection.onSubmit}
      className="flex w-full flex-col items-center gap-8"
    >
      <div className="flex w-full flex-col items-center gap-3 sm:gap-4">
        {provider === "imap" && (
          <SentenceLine
            before={t("serverBefore")}
            after={t("serverAfter")}
            delayMs={100}
            isInvalid={!!errors.host}
            error={
              <OnboardingFieldError
                id="mail-server-error"
                message={errors.host?.message}
              />
            }
          >
            <span className="flex max-w-full min-w-0 max-sm:text-[1.7rem]">
              <SentenceNameInput
                id="mail-server"
                inputMode="url"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-label={t("serverLabel")}
                aria-invalid={!!errors.host}
                aria-describedby="mail-server-error"
                placeholder={t("serverPlaceholder")}
                currentValue={host}
                readOnly={isPending}
                {...form.register("host")}
              />
            </span>
          </SentenceLine>
        )}
        <SentenceLine
          before={t(`passwordBefore.${provider}`)}
          delayMs={provider === "imap" ? 180 : 100}
          isInvalid={!!errors.password}
          error={
            <OnboardingFieldError
              id="mail-password-error"
              message={errors.password?.message}
            />
          }
        >
          <SentencePasswordInput
            id="mail-password"
            aria-label={t("passwordLabel", { address })}
            aria-invalid={!!errors.password}
            aria-describedby="mail-password-error mail-password-hint"
            placeholder={t(`passwordPlaceholder.${provider}`)}
            currentValue={password}
            after={t("passwordAfter")}
            isVisible={connection.isPasswordVisible}
            onToggle={connection.togglePassword}
            readOnly={isPending}
            {...form.register("password")}
          />
        </SentenceLine>
        <div
          id="mail-password-hint"
          className="site-body max-w-xl text-center text-pretty text-muted-foreground"
        >
          <PasswordHint provider={provider} />
        </div>
        {provider === "imap" && <MailServerDetails {...connection} />}
      </div>
      <AccessActions
        message={translate(connection.formError)}
        isPending={isPending}
        label={t("submit")}
        pendingLabel={t("pending")}
      />
    </form>
  )
}
