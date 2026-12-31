import { z } from "zod"
import { emailField, nameField, newPasswordField } from "./fields"

export const signUpSchema = z.object({
  name: nameField,
  email: emailField,
  password: newPasswordField,
})

export type SignUpValues = z.infer<typeof signUpSchema>
