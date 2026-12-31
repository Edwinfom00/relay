"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { Controller } from "react-hook-form"
import { FormMessage } from "@/components/shared/form-message"
import { SubmitButton } from "@/components/shared/submit-button"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ONBOARDING_ROUTES } from "@/modules/onboarding/constants/steps"
import { WORKSPACE_CHOICES } from "@/modules/onboarding/constants/workspace-choices"
import type { useChooseWorkspace } from "@/modules/onboarding/hooks/use-choose-workspace"
import { useOnboardingMessage } from "@/modules/onboarding/hooks/use-onboarding-message"
import { InvitationCodeInput } from "@/modules/onboarding/ui/components/invitation-code-input"
import { OnboardingFieldError } from "@/modules/onboarding/ui/components/onboarding-field-error"
import { SentenceChoice } from "@/modules/onboarding/ui/components/sentence-choice"
import { SentenceLine } from "@/modules/onboarding/ui/components/sentence-line"
import { SentenceNameInput } from "@/modules/onboarding/ui/components/sentence-name-input"
import { SentenceReveal } from "@/modules/onboarding/ui/components/sentence-reveal"

type WorkspaceFormProps = ReturnType<typeof useChooseWorkspace> & {
  hint: React.ReactNode
}

export function WorkspaceForm({
  form,
  choice,
  organizationName,
  address,
  selectChoice,
  changeName,
  changeAddress,
  changeInvitationCode,
  onSubmit,
  isPending,
  formError,
  hint,
}: WorkspaceFormProps) {
  const t = useTranslations("onboarding.workspace")
  const translate = useOnboardingMessage()
  const { errors } = form.formState

  return (
    <form
      noValidate
      method="post"
      onSubmit={onSubmit}
      className="flex w-full flex-col items-center gap-8"
    >
      <div className="flex w-full flex-col items-center">
        <SentenceLine before={t("choiceBefore")} delayMs={100} isFlowing>
          <SentenceChoice
            label={t("choiceLabel")}
            options={WORKSPACE_CHOICES.map((option) => ({
              value: option,
              label: t(`choices.${option}`),
              textAfter: t(`afterChoices.${option}`),
            }))}
            selected={choice}
            disabled={isPending}
            onSelect={selectChoice}
          />
        </SentenceLine>
        <SentenceReveal isShown={choice === "create"}>
          <SentenceLine
            before={t("nameBefore")}
            after={t("nameAfter")}
            delayMs={0}
            isInvalid={!!errors.organizationName}
            error={
              <OnboardingFieldError
                id="workspace-name-error"
                message={errors.organizationName?.message}
              />
            }
          >
            <SentenceNameInput
              id="workspace-name"
              aria-label={t("nameLabel")}
              aria-invalid={!!errors.organizationName}
              aria-describedby="workspace-name-error"
              autoComplete="organization"
              placeholder={t("namePlaceholder")}
              currentValue={organizationName}
              readOnly={isPending}
              {...form.register("organizationName", {
                onChange: (event) => changeName(event.target.value),
              })}
            />
          </SentenceLine>
          <div className="h-3 sm:h-4" />
          <SentenceLine
            before={t("addressBefore")}
            after={t("addressAfter")}
            delayMs={80}
            isInvalid={!!errors.address}
            error={
              <OnboardingFieldError
                id="workspace-address-error"
                message={errors.address?.message}
              />
            }
          >
            <SentenceNameInput
              id="workspace-address"
              aria-label={t("addressLabel")}
              aria-invalid={!!errors.address}
              aria-describedby="workspace-address-error workspace-hint"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={t("addressPlaceholder")}
              currentValue={address}
              readOnly={isPending}
              {...form.register("address", {
                onChange: (event) => changeAddress(event.target.value),
              })}
            />
          </SentenceLine>
        </SentenceReveal>
        <SentenceReveal isShown={choice === "join"}>
          <SentenceLine
            before={t("codeBefore")}
            delayMs={0}
            isCentered
            isInvalid={!!errors.invitationCode}
            error={
              <OnboardingFieldError
                id="workspace-code-error"
                message={errors.invitationCode?.message}
              />
            }
          >
            <Controller
              control={form.control}
              name="invitationCode"
              render={({ field }) => (
                <InvitationCodeInput
                  id="workspace-code"
                  ref={field.ref}
                  name={field.name}
                  value={field.value}
                  onBlur={field.onBlur}
                  onChange={changeInvitationCode}
                  onComplete={() => onSubmit()}
                  aria-label={t("codeLabel")}
                  aria-invalid={!!errors.invitationCode}
                  aria-describedby="workspace-code-error workspace-hint"
                  isPending={isPending}
                />
              )}
            />
          </SentenceLine>
        </SentenceReveal>
        <div
          key={choice}
          id="workspace-hint"
          aria-live="polite"
          className="site-body max-w-xl pt-4 text-center wrap-anywhere text-muted-foreground motion-safe:animate-in motion-safe:duration-500 motion-safe:fill-mode-both motion-safe:fade-in"
        >
          {hint}
        </div>
      </div>
      <div className="flex w-full max-w-72 flex-col gap-3 motion-safe:animate-in motion-safe:delay-300 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in">
        <FormMessage message={translate(formError)} />
        <div className="flex gap-2">
          <Link
            href={ONBOARDING_ROUTES.profile}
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
