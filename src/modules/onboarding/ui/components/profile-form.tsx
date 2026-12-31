"use client"

import { useTranslations } from "next-intl"
import { FormMessage } from "@/components/shared/form-message"
import { SubmitButton } from "@/components/shared/submit-button"
import type { useCompleteProfile } from "@/modules/onboarding/hooks/use-complete-profile"
import { useOnboardingMessage } from "@/modules/onboarding/hooks/use-onboarding-message"
import { OnboardingFieldError } from "@/modules/onboarding/ui/components/onboarding-field-error"
import { SentenceLanguageChoice } from "@/modules/onboarding/ui/components/sentence-language-choice"
import { SentenceLine } from "@/modules/onboarding/ui/components/sentence-line"
import { SentenceNameInput } from "@/modules/onboarding/ui/components/sentence-name-input"
import { TimeZonePicker } from "@/modules/onboarding/ui/components/time-zone-picker"

type ProfileFormProps = ReturnType<typeof useCompleteProfile> & {
  now: Date | null
  shownTimeZone: string
  portalRef: React.RefObject<HTMLDivElement | null>
}

export function ProfileForm({
  form,
  name,
  timeZone,
  selectTimeZone,
  onSubmit,
  isPending,
  formError,
  now,
  shownTimeZone,
  portalRef,
}: ProfileFormProps) {
  const t = useTranslations("onboarding.profile")
  const translate = useOnboardingMessage()
  const { errors } = form.formState

  return (
    <form
      noValidate
      method="post"
      onSubmit={onSubmit}
      className="flex w-full flex-col items-center gap-8"
    >
      <div className="flex w-full flex-col items-center gap-3 sm:gap-4">
        <SentenceLine
          before={t("nameBefore")}
          after={t("nameAfter")}
          delayMs={100}
          isInvalid={!!errors.name}
          error={
            <OnboardingFieldError
              id="profile-name-error"
              message={errors.name?.message}
            />
          }
        >
          <SentenceNameInput
            id="profile-name"
            aria-label={t("nameLabel")}
            aria-invalid={!!errors.name}
            aria-describedby="profile-name-error"
            autoComplete="name"
            placeholder={t("namePlaceholder")}
            currentValue={name}
            disabled={isPending}
            {...form.register("name")}
          />
        </SentenceLine>
        <SentenceLine
          before={t("languageBefore")}
          after={t("languageAfter")}
          delayMs={220}
        >
          <SentenceLanguageChoice disabled={isPending} />
        </SentenceLine>
        <SentenceLine
          before={t("timeZoneBefore")}
          after={t("timeZoneAfter")}
          delayMs={340}
          isInvalid={!!errors.timeZone}
          error={
            <OnboardingFieldError
              id="profile-time-zone-error"
              message={errors.timeZone?.message}
            />
          }
        >
          <TimeZonePicker
            now={now}
            timeZone={timeZone}
            shownTimeZone={shownTimeZone}
            disabled={isPending}
            isInvalid={!!errors.timeZone}
            errorId="profile-time-zone-error"
            portalRef={portalRef}
            onSelect={selectTimeZone}
          />
        </SentenceLine>
      </div>
      <div className="flex w-full max-w-60 flex-col gap-3 motion-safe:animate-in motion-safe:delay-500 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in">
        <FormMessage message={translate(formError)} />
        <SubmitButton
          isPending={isPending}
          label={t("submit")}
          pendingLabel={t("pending")}
        />
      </div>
    </form>
  )
}
