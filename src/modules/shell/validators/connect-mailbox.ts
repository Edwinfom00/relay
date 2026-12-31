import { z } from "zod"
import { MAIL_PROVIDERS } from "@/components/shared/mail-provider-icon"
import { insertMailboxSchema, MAILBOX_NAME_MAX_LENGTH } from "@/db/mailbox-schema"
import { MAIL_ADDRESS_MAX_LENGTH } from "@/db/onboarding-schema"
import {
  IMAP_PORTS,
  isPasswordProvider,
  MAIL_HOST_MAX_LENGTH,
  MAIL_HOST_PATTERN,
  MAIL_LOGIN_MAX_LENGTH,
  MAIL_LOGIN_PATTERN,
} from "@/lib/mail-access"
import { SHELL_VALIDATION_MESSAGES } from "@/modules/shell/constants"

const mailboxFields = insertMailboxSchema
  .pick({ name: true, importsOlderMail: true })
  .required({ importsOlderMail: true })

export const mailAddressField = z
  .string()
  .trim()
  .toLowerCase()
  .max(MAIL_ADDRESS_MAX_LENGTH, SHELL_VALIDATION_MESSAGES.mailAddressInvalid)
  .pipe(z.email(SHELL_VALIDATION_MESSAGES.mailAddressInvalid))

export const connectMailboxSchema = z
  .object({
    mailAddress: mailAddressField,
    mailProvider: z
      .enum(MAIL_PROVIDERS)
      .nullable()
      .refine(
        (provider) => provider !== null,
        SHELL_VALIDATION_MESSAGES.mailProviderRequired
      ),
    name: mailboxFields.shape.name.max(
      MAILBOX_NAME_MAX_LENGTH,
      SHELL_VALIDATION_MESSAGES.mailboxNameTooLong
    ),
    importsOlderMail: mailboxFields.shape.importsOlderMail,
    host: z
      .string()
      .trim()
      .toLowerCase()
      .max(MAIL_HOST_MAX_LENGTH, SHELL_VALIDATION_MESSAGES.mailServerInvalid),
    port: z.enum(IMAP_PORTS),
    username: z
      .string()
      .trim()
      .max(MAIL_LOGIN_MAX_LENGTH, SHELL_VALIDATION_MESSAGES.mailUsernameInvalid)
      .regex(MAIL_LOGIN_PATTERN, SHELL_VALIDATION_MESSAGES.mailUsernameInvalid),
    password: z
      .string()
      .max(MAIL_LOGIN_MAX_LENGTH, SHELL_VALIDATION_MESSAGES.mailLoginRejected)
      .regex(MAIL_LOGIN_PATTERN, SHELL_VALIDATION_MESSAGES.mailLoginRejected),
  })
  .refine(
    ({ mailProvider, host }) =>
      mailProvider !== "imap" || !host || MAIL_HOST_PATTERN.test(host),
    { path: ["host"], message: SHELL_VALIDATION_MESSAGES.mailServerInvalid }
  )
  .refine(
    ({ mailProvider, password }) =>
      !isPasswordProvider(mailProvider) || password.length > 0,
    {
      path: ["password"],
      message: SHELL_VALIDATION_MESSAGES.mailPasswordRequired,
    }
  )

export type ConnectMailboxInput = z.input<typeof connectMailboxSchema>

export type ConnectMailboxValues = z.infer<typeof connectMailboxSchema>
