import { useTranslations } from "next-intl"
import { IMAP_PORTS } from "@/modules/onboarding/constants/mail-access"
import type { useConnectMailServer } from "@/modules/onboarding/hooks/use-connect-mail-server"
import { OnboardingFieldError } from "@/modules/onboarding/ui/components/onboarding-field-error"
import { SentenceChoice } from "@/modules/onboarding/ui/components/sentence-choice"
import { SentenceLine } from "@/modules/onboarding/ui/components/sentence-line"
import { SentenceNameInput } from "@/modules/onboarding/ui/components/sentence-name-input"
import { SentenceReveal } from "@/modules/onboarding/ui/components/sentence-reveal"

type MailServerDetailsProps = Pick<
  ReturnType<typeof useConnectMailServer>,
  | "form"
  | "port"
  | "username"
  | "selectPort"
  | "areDetailsShown"
  | "showDetails"
  | "isPending"
>

export function MailServerDetails({
  form,
  port,
  username,
  selectPort,
  areDetailsShown,
  showDetails,
  isPending,
}: MailServerDetailsProps) {
  const t = useTranslations("onboarding.permission")
  const { errors } = form.formState

  return (
    <>
      {!areDetailsShown && (
        <p className="text-center text-sm wrap-anywhere text-muted-foreground">
          {t("details", { port, username })}{" "}
          <button
            type="button"
            onClick={showDetails}
            className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:text-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t("changeDetails")}
          </button>
        </p>
      )}
      <SentenceReveal isShown={areDetailsShown}>
        <SentenceLine before={t("portBefore")} delayMs={0} isFlowing>
          <SentenceChoice
            label={t("portLabel")}
            options={IMAP_PORTS.map((option) => ({
              value: option,
              label: option,
              textAfter: t(`afterPorts.${option}`),
            }))}
            selected={port}
            disabled={isPending}
            onSelect={selectPort}
          />
        </SentenceLine>
        <div className="h-3 sm:h-4" />
        <SentenceLine
          before={t("usernameBefore")}
          after={t("usernameAfter")}
          delayMs={80}
          isInvalid={!!errors.username}
          error={
            <OnboardingFieldError
              id="mail-username-error"
              message={errors.username?.message}
            />
          }
        >
          <span className="flex max-w-full min-w-0 max-sm:text-[1.7rem]">
            <SentenceNameInput
              id="mail-username"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-label={t("usernameLabel")}
              aria-invalid={!!errors.username}
              aria-describedby="mail-username-error"
              placeholder={t("usernamePlaceholder")}
              currentValue={username}
              readOnly={isPending}
              {...form.register("username")}
            />
          </span>
        </SentenceLine>
      </SentenceReveal>
    </>
  )
}
