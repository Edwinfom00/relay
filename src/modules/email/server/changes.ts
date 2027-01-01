import "server-only"
import type { DatabaseTransaction } from "@/db"
import type {
  MailboxSource,
  SourceFolder,
  SourceMessage,
} from "@/server/providers/mailbox-source"
import {
  findSyncedIds,
  removeMessages,
  storeMessages,
  type MailOwner,
} from "./messages"

type ChangesRequest = {
  mailboxId: string
  source: MailboxSource
  accessToken: string
  cursor: string
  keepsFrom: Date
  knownSince: Date
}

type MailChanges = {
  cursor: string
  hasMore: boolean
  folders: SourceFolder[]
  messages: SourceMessage[]
  removedIds: string[]
  arrivedIds: string[]
}

export async function readChanges({
  mailboxId,
  source,
  accessToken,
  cursor,
  keepsFrom,
  knownSince,
}: ChangesRequest): Promise<MailChanges> {
  const { changedIds, ...position } = await source.listChanges(
    accessToken,
    cursor
  )
  if (changedIds.length === 0) {
    return {
      ...position,
      folders: [],
      messages: [],
      removedIds: [],
      arrivedIds: [],
    }
  }

  const [folders, changed, known] = await Promise.all([
    source.listFolders(accessToken),
    source.readMessages(accessToken, changedIds, "full"),
    findSyncedIds(mailboxId, changedIds, knownSince),
  ])
  const messages = changed.filter(
    ({ id, isDiscarded, receivedAt }) =>
      !isDiscarded && (receivedAt >= keepsFrom || known.has(id))
  )
  const inboxIds = folders
    .filter(({ kind }) => kind === "inbox")
    .map(({ id }) => id)
  const keptIds = new Set(messages.map(({ id }) => id))
  return {
    ...position,
    folders,
    messages,
    removedIds: changedIds.filter((id) => !keptIds.has(id)),
    arrivedIds: messages
      .filter(
        ({ id, folderIds }) =>
          !known.has(id) &&
          folderIds.some((folder) => inboxIds.includes(folder))
      )
      .map(({ id }) => id),
  }
}

export async function storeChanges(
  tx: DatabaseTransaction,
  owner: MailOwner,
  { folders, messages, removedIds }: MailChanges
) {
  await storeMessages(tx, owner, { detail: "full", folders, messages })
  await removeMessages(tx, owner.mailboxId, removedIds)
}
