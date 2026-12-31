import { z } from "zod"
import {
  AUTH_VALIDATION_MESSAGES,
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  VERIFICATION_CODE_LENGTH,
} from "@/modules/auth/constants"

export const nameField = z
  .string()
  .trim()
  .min(1, AUTH_VALIDATION_MESSAGES.nameRequired)
  .max(NAME_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.nameTooLong)

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(EMAIL_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.emailInvalid)
  .pipe(z.email(AUTH_VALIDATION_MESSAGES.emailInvalid))

export const codeField = z
  .string()
  .regex(/^\d+$/, AUTH_VALIDATION_MESSAGES.codeIncomplete)
  .length(VERIFICATION_CODE_LENGTH, AUTH_VALIDATION_MESSAGES.codeIncomplete)

export const currentPasswordField = z
  .string()
  .min(1, AUTH_VALIDATION_MESSAGES.passwordRequired)
  .max(PASSWORD_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.passwordTooLong)

export const newPasswordField = z
  .string()
  .min(PASSWORD_MIN_LENGTH, AUTH_VALIDATION_MESSAGES.passwordTooShort)
  .max(PASSWORD_MAX_LENGTH, AUTH_VALIDATION_MESSAGES.passwordTooLong)
