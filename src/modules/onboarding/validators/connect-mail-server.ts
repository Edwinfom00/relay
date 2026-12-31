import { z } from "zod"
import {
  IMAP_PORTS,
  MAIL_HOST_MAX_LENGTH,
  MAIL_HOST_PATTERN,
  MAIL_LOGIN_MAX_LENGTH,
  MAIL_LOGIN_PATTERN,
} from "@/lib/mail-access"
import { ONBOARDING_VALIDATION_MESSAGES } from "@/modules/onboarding/constants/steps"

export const connectMailServerSchema = z.object({
  host: z
    .string()
    .trim()
    .toLowerCase()
    .max(
      MAIL_HOST_MAX_LENGTH,
      ONBOARDING_VALIDATION_MESSAGES.mailServerInvalid
    )
    .regex(MAIL_HOST_PATTERN, ONBOARDING_VALIDATION_MESSAGES.mailServerInvalid),
  port: z.enum(IMAP_PORTS),
  username: z
    .string()
    .trim()
    .min(1, ONBOARDING_VALIDATION_MESSAGES.mailUsernameRequired)
    .max(
      MAIL_LOGIN_MAX_LENGTH,
      ONBOARDING_VALIDATION_MESSAGES.mailUsernameRequired
    )
    .regex(
      MAIL_LOGIN_PATTERN,
      ONBOARDING_VALIDATION_MESSAGES.mailUsernameRequired
    ),
  password: z
    .string()
    .min(1, ONBOARDING_VALIDATION_MESSAGES.mailPasswordRequired)
    .max(
      MAIL_LOGIN_MAX_LENGTH,
      ONBOARDING_VALIDATION_MESSAGES.mailLoginRejected
    )
    .regex(
      MAIL_LOGIN_PATTERN,
      ONBOARDING_VALIDATION_MESSAGES.mailLoginRejected
    ),
})

export type ConnectMailServerValues = z.infer<typeof connectMailServerSchema>
