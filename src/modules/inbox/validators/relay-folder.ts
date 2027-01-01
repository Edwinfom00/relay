import { z } from "zod"
import { insertRelayFolderSchema } from "@/db/relay-folder-schema"
import { FOLDER_NAME_MAX_LENGTH } from "@/lib/mail-folders"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import { filterFields } from "./filter-threads"
import { viewIdSchema } from "./thread-view"

export const relayFolderSchema = insertRelayFolderSchema
  .pick({ icon: true, matchesAnyRule: true, skipsInbox: true })
  .required()
  .extend({
    name: z
      .string()
      .trim()
      .min(1, INBOX_ERROR_MESSAGES.folderNameRequired)
      .max(FOLDER_NAME_MAX_LENGTH, INBOX_ERROR_MESSAGES.folderNameTooLong),
    mailboxId: filterFields.mailbox,
    rules: filterFields.rules.refine(
      (rules) => rules.some(({ value }) => value),
      INBOX_ERROR_MESSAGES.folderRulesMissing
    ),
  })

export type RelayFolderValues = z.infer<typeof relayFolderSchema>

export const saveRelayFolderSchema = z.object({
  folderId: viewIdSchema.optional(),
  values: relayFolderSchema,
})

export const deleteRelayFolderSchema = z.object({
  folderId: viewIdSchema,
  isShown: z.boolean(),
})

export type DeleteRelayFolderValues = z.infer<typeof deleteRelayFolderSchema>
