import Link from "next/link"
import { useTranslations } from "next-intl"
import { FormMessage } from "@/components/shared/form-message"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { SubmitButton } from "@/components/shared/submit-button"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { OLDER_MAIL_CHOICES } from "@/modules/onboarding/constants/mail-drawer"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"
import { useOnboardingMessage } from "@/modules/onboarding/hooks/use-onboarding-message"
import type { useStartImport } from "@/modules/onboarding/hooks/use-start-import"
import { OnboardingFieldError } from "@/modules/onboarding/ui/components/onboarding-field-error"
import { SentenceChoice } from "@/modules/onboarding/ui/components/sentence-choice"
import { SentenceLine } from "@/modules/onboarding/ui/components/sentence-line"
import { SentenceNameInput } from "@/modules/onboarding/ui/components/sentence-name-input"

type ImportFormProps = ReturnType<typeof useStartImport> & {
  provider: MailProvider
  isSupported: boolean
}

export function ImportForm({
  form,
  name,
  importsOlderMail,
  selectOlderMail,
  onSubmit,
  isPending,
  formError,
  provider,
  isSupported,
}: ImportFormProps) {
  const t = useTranslations("onboarding.import")
  const providerName = useTranslations("common.mailProviders")
  const translate = useOnboardingMessage()
  const { errors } = form.formState

  return (
    <form
      noValidate
      method="post"
      onSubmit={onSubmit}
      className="flex w-full flex-col items-center gap-7"
    >
      <div className="flex w-full flex-col items-center gap-3 sm:gap-4">
        <SentenceLine
          before={t("nameBefore")}
          after={t("nameAfter")}
          delayMs={100}
          isInvalid={!!errors.name}
          error={
            <OnboardingFieldError
              id="mailbox-name-error"
              message={errors.name?.message}
            />
          }
        >
          <SentenceNameInput
            id="mailbox-name"
            aria-label={t("nameLabel")}
            aria-invalid={!!errors.name}
            aria-describedby="mailbox-name-error"
            autoComplete="off"
            placeholder={t("namePlaceholder")}
            currentValue={name}
            readOnly={isPending}
            {...form.register("name")}
          />
        </SentenceLine>
        <SentenceLine before={t("rangeBefore")} delayMs={220} isFlowing>
          <SentenceChoice
            label={t("rangeLabel")}
            options={OLDER_MAIL_CHOICES.map((choice) => ({
              value: choice,
              label: t(`range.${choice}`),
              textAfter: t(`afterRange.${choice}`),
            }))}
            selected={importsOlderMail ? "older" : "nothing"}
            disabled={isPending}
            onSelect={(choice) => selectOlderMail(choice === "older")}
          />
        </SentenceLine>
      </div>
      <p className="site-body max-w-xl text-center text-pretty text-muted-foreground motion-safe:animate-in motion-safe:delay-300 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in">
        {isSupported
          ? t("hint")
          : t("waitingHint", { provider: providerName(provider) })}
      </p>
      <div className="flex w-full max-w-md flex-col items-center gap-3 motion-safe:animate-in motion-safe:delay-500 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in">
        <FormMessage message={translate(formError)} />
        <div className="flex w-full max-w-80 gap-2">
          <Link
            href={ONBOARDING_ROUTES.permission}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 rounded-md px-5"
            )}
          >
            {t("back")}
          </Link>
          <div className="flex-1">
            <SubmitButton
              isPending={isPending}
              label={isSupported ? t("submit") : t("save")}
              pendingLabel={isSupported ? t("pending") : t("saving")}
            />
          </div>
        </div>
      </div>
    </form>
  )
}
