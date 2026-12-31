import { z } from "zod"
import {
  IMAP_PORTS,
  MAIL_HOST_MAX_LENGTH,
  MAIL_LOGIN_MAX_LENGTH,
} from "@/modules/onboarding/constants/mail-access"
import { ONBOARDING_VALIDATION_MESSAGES } from "@/modules/onboarding/constants/steps"

const HOST_NAME =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])$/

const SINGLE_LINE = /^[^\r\n\0]*$/

export const connectMailServerSchema = z.object({
  host: z
    .string()
    .trim()
    .toLowerCase()
    .max(
      MAIL_HOST_MAX_LENGTH,
      ONBOARDING_VALIDATION_MESSAGES.mailServerInvalid
    )
    .regex(HOST_NAME, ONBOARDING_VALIDATION_MESSAGES.mailServerInvalid),
  port: z.enum(IMAP_PORTS),
  username: z
    .string()
    .trim()
    .min(1, ONBOARDING_VALIDATION_MESSAGES.mailUsernameRequired)
    .max(
      MAIL_LOGIN_MAX_LENGTH,
      ONBOARDING_VALIDATION_MESSAGES.mailUsernameRequired
    )
    .regex(SINGLE_LINE, ONBOARDING_VALIDATION_MESSAGES.mailUsernameRequired),
  password: z
    .string()
    .min(1, ONBOARDING_VALIDATION_MESSAGES.mailPasswordRequired)
    .max(
      MAIL_LOGIN_MAX_LENGTH,
      ONBOARDING_VALIDATION_MESSAGES.mailLoginRejected
    )
    .regex(SINGLE_LINE, ONBOARDING_VALIDATION_MESSAGES.mailLoginRejected),
})

export type ConnectMailServerValues = z.infer<typeof connectMailServerSchema>
