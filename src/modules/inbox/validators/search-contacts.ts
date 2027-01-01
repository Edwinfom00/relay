import { z } from "zod"
import { SEARCH_MAX_LENGTH } from "@/modules/inbox/constants"

export const searchContactsSchema = z
  .string()
  .trim()
  .transform((query) => query.slice(0, SEARCH_MAX_LENGTH))
