import "server-only"
import { listContacts, listFavoriteContacts } from "@/modules/email/server"
import type { ContactResults } from "@/modules/inbox/@types"
import {
  CONTACT_BOOK_SIZE,
  FOUND_CONTACTS_MAX,
} from "@/modules/inbox/constants/composing"
import type { loadReader } from "./queries"
import { logoOf } from "./sender-logos"

type Reader = Awaited<ReturnType<typeof loadReader>>

export async function readContacts(
  { userId, workspace, mailboxes }: Reader,
  query: string
): Promise<ContactResults> {
  if (!workspace) return { contacts: [], hasMore: false }

  const limit = query ? FOUND_CONTACTS_MAX : CONTACT_BOOK_SIZE
  const [found, favorites] = await Promise.all([
    listContacts(mailboxes, { query, limit: limit + 1 }),
    listFavoriteContacts({ userId, workspaceId: workspace.id }),
  ])
  const favoriteAddresses = new Set(favorites.map(({ address }) => address))
  const listed = query
    ? found.slice(0, limit)
    : [
        ...favorites,
        ...found
          .slice(0, limit)
          .filter(({ address }) => !favoriteAddresses.has(address)),
      ]

  return {
    contacts: listed.map(({ address, name }) => ({
      address,
      name: name || address,
      logo: logoOf(address, name),
      isFavorite: favoriteAddresses.has(address),
    })),
    hasMore: found.length > limit,
  }
}
