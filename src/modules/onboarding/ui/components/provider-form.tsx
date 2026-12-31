"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { FormMessage } from "@/components/shared/form-message"
import { SubmitButton } from "@/components/shared/submit-button"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"
import type { useChooseProvider } from "@/modules/onboarding/hooks/use-choose-provider"
import { useOnboardingMessage } from "@/modules/onboarding/hooks/use-onboarding-message"
import { OnboardingFieldError } from "@/modules/onboarding/ui/components/onboarding-field-error"
import { ProviderStatus } from "@/modules/onboarding/ui/components/provider-status"
import { SentenceLine } from "@/modules/onboarding/ui/components/sentence-line"
import { SentenceNameInput } from "@/modules/onboarding/ui/components/sentence-name-input"

type ProviderFormProps = ReturnType<typeof useChooseProvider>

export function ProviderForm({
  form,
  mailAddress,
  domain,
  provider,
  isPicked,
  recognition,
  onSubmit,
  isPending,
  formError,
}: ProviderFormProps) {
  const t = useTranslations("onboarding.provider")
  const translate = useOnboardingMessage()
  const { errors } = form.formState
  const error = errors.mailAddress ?? errors.mailProvider

  return (
    <form
      noValidate
      method="post"
      onSubmit={onSubmit}
      className="flex w-full flex-col items-center gap-8"
    >
      <div className="flex w-full flex-col items-center">
        <SentenceLine
          before={t("addressBefore")}
          after={t("addressAfter")}
          delayMs={100}
          isInvalid={!!error}
          error={
            <OnboardingFieldError
              id="mail-address-error"
              message={error?.message}
            />
          }
        >
          <span className="flex max-w-full min-w-0 max-sm:text-[1.7rem]">
            <SentenceNameInput
              id="mail-address"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              aria-label={t("addressLabel")}
              aria-invalid={!!error}
              aria-describedby="mail-address-error mail-address-status"
              placeholder={t("addressPlaceholder")}
              currentValue={mailAddress}
              readOnly={isPending}
              {...form.register("mailAddress", {
                onChange: () => form.clearErrors(),
              })}
            />
          </span>
        </SentenceLine>
        <div
          id="mail-address-status"
          aria-live="polite"
          className="site-body max-w-xl pt-5 text-center text-pretty wrap-anywhere text-muted-foreground"
        >
          <ProviderStatus
            domain={domain}
            provider={provider}
            isPicked={isPicked}
            recognition={recognition}
          />
        </div>
      </div>
      <div className="flex w-full max-w-72 flex-col gap-3 motion-safe:animate-in motion-safe:delay-300 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in">
        <FormMessage message={translate(formError)} />
        <div className="flex gap-2">
          <Link
            href={ONBOARDING_ROUTES.workspace}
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
              label={t("submit")}
              pendingLabel={t("pending")}
            />
          </div>
        </div>
      </div>
    </form>
  )
}
