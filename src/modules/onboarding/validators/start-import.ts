import { z } from "zod"
import { insertMailboxSchema, MAILBOX_NAME_MAX_LENGTH } from "@/db/mailbox-schema"
import { ONBOARDING_VALIDATION_MESSAGES } from "@/modules/onboarding/constants/steps"

const importFields = insertMailboxSchema
  .pick({ name: true, importsOlderMail: true })
  .required({ importsOlderMail: true })

export const startImportSchema = importFields.extend({
  name: importFields.shape.name
    .min(1, ONBOARDING_VALIDATION_MESSAGES.mailboxNameRequired)
    .max(
      MAILBOX_NAME_MAX_LENGTH,
      ONBOARDING_VALIDATION_MESSAGES.mailboxNameTooLong
    ),
})

export type StartImportValues = z.infer<typeof startImportSchema>
