import { z } from "zod"
import { codeField } from "./fields"

export const verifyEmailSchema = z.object({ code: codeField })

export type VerifyEmailValues = z.infer<typeof verifyEmailSchema>
