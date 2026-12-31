import { z } from "zod"
import { MAIL_PROVIDERS } from "@/components/shared/mail-provider-icon"
import { insertOnboardingProgressSchema } from "@/db/onboarding-schema"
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
    ),
})

export type ChooseProviderInput = z.input<typeof chooseProviderSchema>

export type ChooseProviderValues = z.infer<typeof chooseProviderSchema>
