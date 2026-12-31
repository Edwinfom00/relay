import { z } from "zod"
import { MAIL_PROVIDERS } from "@/components/shared/mail-provider-icon"
import { insertOnboardingProgressSchema } from "@/db/onboarding-schema"
import { AVAILABLE_MAIL_PROVIDERS } from "@/modules/onboarding/constants/mail-providers"
import { ONBOARDING_VALIDATION_MESSAGES } from "@/modules/onboarding/constants/steps"

const mailFields = insertOnboardingProgressSchema.pick({ mailAddress: true })

export const mailAddressField = mailFields.shape.mailAddress.pipe(
  z.email(ONBOARDING_VALIDATION_MESSAGES.mailAddressInvalid)
)

export const chooseProviderSchema = z.object({
  mailAddress: mailAddressField,
  mailProvider: z
    .enum(MAIL_PROVIDERS)
    .nullable()
    .refine(
      (provider) => provider !== null,
      ONBOARDING_VALIDATION_MESSAGES.mailProviderRequired
    )
    .refine(
      (provider) =>
        provider === null || AVAILABLE_MAIL_PROVIDERS.includes(provider),
      ONBOARDING_VALIDATION_MESSAGES.mailProviderUnavailable
    ),
})

export type ChooseProviderInput = z.input<typeof chooseProviderSchema>

export type ChooseProviderValues = z.infer<typeof chooseProviderSchema>
