import { z } from "zod"
import {
  AUTH_ERROR_MESSAGES,
  AUTH_VALIDATION_MESSAGES,
  RESET_TOKEN_MAX_LENGTH,
} from "@/modules/auth/constants"
import { newPasswordField } from "./fields"

export const resetPasswordSchema = z
  .object({
    token: z
      .string()
      .min(1, AUTH_ERROR_MESSAGES.resetLinkInvalid)
      .max(RESET_TOKEN_MAX_LENGTH, AUTH_ERROR_MESSAGES.resetLinkInvalid),
    password: newPasswordField,
    confirmation: z.string(),
  })
  .refine(({ password, confirmation }) => password === confirmation, {
    path: ["confirmation"],
    message: AUTH_VALIDATION_MESSAGES.passwordMismatch,
  })

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>
