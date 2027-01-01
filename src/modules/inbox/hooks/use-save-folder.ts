"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import type { InboxErrorMessageKey } from "@/modules/inbox/@types"
import {
  INBOX_ERROR_MESSAGES,
  RULE_VALUE_MAX_LENGTH,
} from "@/modules/inbox/constants"
import {
  DEFAULT_FOLDER_ICON,
  FOLDER_NAME_MAX_LENGTH,
  type FolderIcon,
} from "@/lib/mail-folders"
import type { MailRule } from "@/lib/mail-rules"
import { saveRelayFolderAction } from "@/modules/inbox/server/actions"
import {
  relayFolderSchema,
  type RelayFolderValues,
} from "@/modules/inbox/validators/relay-folder"

export type EditedFolder = Omit<RelayFolderValues, "mailboxId"> & {
  id: string
  mailboxId: string | null
}

type UseSaveFolderOptions = {
  folder?: EditedFolder
  sender?: { name: string; address: string }
  onSaved: (folderId: string) => void
}

const EMPTY_RULE: MailRule = { field: "from", operator: "contains", value: "" }

function startingValues({
  folder,
  sender,
}: Pick<UseSaveFolderOptions, "folder" | "sender">): RelayFolderValues {
  if (folder) {
    const { name, icon, mailboxId, matchesAnyRule, skipsInbox, rules } = folder
    return {
      name,
      icon,
      mailboxId: mailboxId ?? "",
      matchesAnyRule,
      skipsInbox,
      rules,
    }
  }
  return {
    name: sender?.name.slice(0, FOLDER_NAME_MAX_LENGTH) ?? "",
    icon: DEFAULT_FOLDER_ICON,
    mailboxId: "",
    matchesAnyRule: true,
    skipsInbox: false,
    rules: [
      sender
        ? {
            field: "from",
            operator: "is",
            value: sender.address.slice(0, RULE_VALUE_MAX_LENGTH),
          }
        : EMPTY_RULE,
    ],
  }
}

export function useSaveFolder({
  folder,
  sender,
  onSaved,
}: UseSaveFolderOptions) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<InboxErrorMessageKey | null>(null)
  const [defaultValues] = useState(() => startingValues({ folder, sender }))
  const form = useForm<RelayFolderValues>({
    resolver: zodResolver(relayFolderSchema),
    defaultValues,
    mode: "onSubmit",
  })
  const rules = useFieldArray({ control: form.control, name: "rules" })
  const values = {
    ...defaultValues,
    ...useWatch({ control: form.control }),
  } as RelayFolderValues

  function selectIcon(icon: FolderIcon) {
    form.setValue("icon", icon, { shouldDirty: true })
  }

  function selectMailbox(mailboxId: string) {
    form.setValue("mailboxId", mailboxId, { shouldDirty: true })
  }

  function setMatchesAnyRule(matchesAnyRule: boolean) {
    form.setValue("matchesAnyRule", matchesAnyRule, { shouldDirty: true })
  }

  function setSkipsInbox(skipsInbox: boolean) {
    form.setValue("skipsInbox", skipsInbox, { shouldDirty: true })
  }

  const onSubmit = form.handleSubmit((submitted) => {
    setFormError(null)
    startTransition(async () => {
      const result = await saveRelayFolderAction({
        folderId: folder?.id,
        values: submitted,
      }).catch(() => undefined)
      if (result?.ok) onSaved(result.data)
      else setFormError(result?.message ?? INBOX_ERROR_MESSAGES.folderNotSaved)
    })
  })

  return {
    form,
    values,
    rules: rules.fields,
    addRule: () => rules.append(EMPTY_RULE),
    removeRule: rules.remove,
    selectIcon,
    selectMailbox,
    setMatchesAnyRule,
    setSkipsInbox,
    onSubmit,
    isPending,
    formError,
  }
}

export type SaveFolderControls = ReturnType<typeof useSaveFolder>
