import { z } from "zod"
import {
  AUTH_ERROR_MESSAGES,
  SOCIAL_PROVIDERS,
} from "@/modules/auth/constants"

export const socialSignInSchema = z.object({
  provider: z.enum(SOCIAL_PROVIDERS, {
    error: AUTH_ERROR_MESSAGES.providerInvalid,
  }),
})

export type SocialSignInValues = z.infer<typeof socialSignInSchema>
